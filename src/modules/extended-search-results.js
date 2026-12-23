import { Logger } from '../core/errors.js';
import { onDomReady } from '../core/lifecycle.js';
import { injectStyle } from '../core/styles.js';

const MODULE_ID = 'extended-search-results';
const NATIVE_LIMIT = 100;
const EXTENDED_LIMIT = 500;
const PAGES_PER_GROUP = EXTENDED_LIMIT / NATIVE_LIMIT;
const PAGE_SIZE_PARAM = 'mb_page_size';
const REQUEST_DELAY = 350;
const QUERY_METADATA = new Set(['o', 'limit', 'k_uid', 'qid', 'queryid']);

function searchUrl(base, page, limit = NATIVE_LIMIT, extended = false) {
  const url = new URL(base);
  url.searchParams.set('pageno', String(page));
  url.searchParams.set('disp_number', String(limit));
  url.searchParams.delete(PAGE_SIZE_PARAM);
  if (extended) url.searchParams.set(PAGE_SIZE_PARAM, String(EXTENDED_LIMIT));
  url.hash = '';
  return url.href;
}

function numeric(value) {
  if (value == null || String(value).trim() === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function productId(item) {
  return item.querySelector('[data-np-itemid]')?.getAttribute('data-np-itemid');
}

function readPage(doc) {
  const results = doc.querySelector('.search-result') || doc.querySelector('.search-page');
  const root = results?.querySelector('.item-list');
  const list = root?.querySelector(':scope > ul');
  const items = Array.from(list?.children || []).filter(item => item.tagName === 'LI' && productId(item));
  const query = root?.getAttribute('data-np-querystring');
  const params = new URLSearchParams(query || '');
  const signature = query && JSON.stringify(
    [...params].filter(([key]) => !QUERY_METADATA.has(key)).map(pair => JSON.stringify(pair)).sort()
  );
  const pager = results?.querySelector('.pagenavi');
  const currentLink = pager?.querySelector('.current');
  const count = results?.querySelector('.count-result, .search-meta .search-val')?.textContent || '';

  return {
    list,
    pager,
    items,
    signature,
    total: Number.parseInt(count.replace(/\D/g, ''), 10),
    visiblePage: numeric(currentLink?.getAttribute('title') || currentLink?.textContent),
    hiddenPage: numeric(doc.querySelector('#form1 input[name="pageno"]')?.value),
    offset: numeric(params.get('o')),
    limit: numeric(params.get('limit'))
  };
}

function pageMatches(info, page) {
  if (info.visiblePage === page || info.offset === (page - 1) * NATIVE_LIMIT) return true;
  return info.visiblePage === null && info.offset === null && info.hiddenPage === page;
}

function preservePageSize() {
  const form = document.querySelector('#form1');
  if (!form) return;

  const limit = form.querySelector('input[name="disp_number"]');
  if (limit) limit.value = String(NATIVE_LIMIT);
  const page = form.querySelector('input[name="pageno"]');
  if (page) page.value = '1';

  let marker = form.querySelector(`input[name="${PAGE_SIZE_PARAM}"]`);
  if (!marker) {
    marker = document.createElement('input');
    marker.type = 'hidden';
    marker.name = PAGE_SIZE_PARAM;
    form.appendChild(marker);
  }
  marker.value = String(EXTENDED_LIMIT);
}

function searchBases(current) {
  const normalized = document.querySelector('meta[property="og:url"]')?.content;
  if (normalized) {
    try {
      const url = new URL(normalized, current);
      if (url.origin === current.origin && url.pathname === current.pathname &&
          searchUrl(url, 1) !== searchUrl(current, 1)) {
        return [current, url];
      }
    } catch {
      // Ignore invalid metadata.
    }
  }
  return [current];
}

function waitForNextRequest() {
  return new Promise(resolve => setTimeout(resolve, REQUEST_DELAY));
}

async function fetchProducts(base, page, signature, seen) {
  const response = await fetch(searchUrl(base, page), {
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const finalUrl = new URL(response.url);
  if (finalUrl.origin !== base.origin || finalUrl.pathname !== base.pathname) {
    throw new Error('Unexpected redirect');
  }

  const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
  const info = readPage(doc);
  if (!info.items.length) throw new Error('No products returned');
  if (!pageMatches(info, page)) {
    throw new Error(`Wrong page (pagination=${info.visiblePage}, offset=${info.offset}, hidden=${info.hiddenPage})`);
  }
  if (signature && info.signature && info.signature !== signature) {
    throw new Error('Returned search filters differ');
  }
  if (info.limit !== null && info.limit !== NATIVE_LIMIT) {
    throw new Error(`Unexpected search limit: ${info.limit}`);
  }
  if (info.items.length > NATIVE_LIMIT) throw new Error(`Unexpected page size: ${info.items.length}`);

  const products = new Map();
  for (const item of info.items) {
    const id = productId(item);
    if (!seen.has(id) && !products.has(id)) products.set(id, item);
  }
  if (!products.size) throw new Error('All returned products are duplicates');
  return products;
}

function updatePager(pager, base, start, total) {
  if (!pager) return;

  const group = Math.floor((start - 1) / PAGES_PER_GROUP) + 1;
  const last = Math.ceil(total / EXTENDED_LIMIT);
  pager.replaceChildren();

  function addLink(label, page, className = '') {
    const link = document.createElement('a');
    link.textContent = label;
    link.href = searchUrl(base, (page - 1) * PAGES_PER_GROUP + 1, NATIVE_LIMIT, true);
    link.className = className;
    if (className === 'current') link.setAttribute('aria-current', 'page');
    pager.append(link, ' ');
  }

  if (group > 1) addLink('PREV', group - 1, 'pagenavi-prev');
  let previous = 0;
  for (let page = 1; page <= last; page++) {
    if (page !== 1 && page !== last && Math.abs(page - group) > 2) continue;
    if (previous && page > previous + 1) pager.append('... ');
    addLink(String(page), page, page === group ? 'current' : '');
    previous = page;
  }
  if (group < last) addLink('NEXT', group + 1, 'pagenavi-next');
  pager.style.display = '';
}

function loadGroup(current, start, initial) {
  const { list, total, signature, pager } = initial;
  const end = Math.min(start + PAGES_PER_GROUP - 1, Math.ceil(total / NATIVE_LIMIT));
  const target = Math.min(EXTENDED_LIMIT, Math.max(0, total - (start - 1) * NATIVE_LIMIT));
  const seen = new Set(initial.items.map(productId));
  const bases = searchBases(current);
  let nextPage = start + 1;
  let loading = false;

  const status = document.createElement('div');
  status.style.cssText = 'padding: 10px; margin: 8px 0; text-align: center; font-weight: bold;';
  status.setAttribute('role', 'status');
  const message = document.createElement('span');
  const retry = document.createElement('button');
  retry.type = 'button';
  const fallback = document.createElement('a');
  fallback.textContent = 'Open native page';
  status.append(message, ' ', retry, ' ', fallback);

  function showError(page, error, canRetry) {
    message.textContent = `Loaded ${seen.size} / ${target} products. Page ${page} failed: ${error.message}.`;
    retry.hidden = !canRetry;
    retry.textContent = `Retry page ${page}`;
    fallback.href = searchUrl(bases[0], page);
    if (!status.isConnected) list.parentElement.before(status);
    Logger.moduleError(MODULE_ID, message.textContent, error);
  }

  if (!pageMatches(initial, start)) {
    showError(start, new Error('Wrong starting page'), false);
    return;
  }
  if (pager) pager.style.display = 'none';

  async function load() {
    if (loading) return;
    loading = true;
    status.remove();
    try {
      for (; nextPage <= end; nextPage++) {
        await waitForNextRequest();

        let products;
        const failures = [];
        for (const base of bases) {
          try {
            products = await fetchProducts(base, nextPage, signature, seen);
            if (base !== bases[0]) bases.reverse();
            break;
          } catch (error) {
            failures.push(error.message);
            if (base !== bases.at(-1)) await waitForNextRequest();
          }
        }
        if (!products) throw new Error(failures.join(' | '));

        const fragment = document.createDocumentFragment();
        for (const item of products.values()) {
          const clone = document.importNode(item, true);
          clone.querySelectorAll('script').forEach(script => script.remove());
          fragment.appendChild(clone);
        }
        list.appendChild(fragment);
        for (const id of products.keys()) seen.add(id);

        try {
          window.lazySizes?.loader?.checkElems?.();
        } catch {
          // The listing image module can load thumbnails independently.
        }
      }
    } catch (error) {
      showError(nextPage, error, true);
      return;
    } finally {
      loading = false;
    }
    updatePager(pager, bases[0], start, total);
  }

  retry.addEventListener('click', load);
  load();
}

function installFilters(anchor, lists) {
  if (!lists.length || document.querySelector('.mb-result-filters')) return;
  // CSS also covers cards appended later by the 500-result loader.
  injectStyle('result-filters', `
    .item-list.mb-hide-sold-out > ul > li:has(.resale_request),
    .item-list.mb-hide-sold-out > ul > li:has(.item-state-cation):not(:has(.to_cart)),
    .item-list.mb-hide-ebooks > ul > li:has(.dl_to_wish) { display: none !important; }
    .mb-result-filters {
      display: inline-flex; flex-wrap: wrap; gap: 4px 12px; margin: 4px 10px;
      vertical-align: middle; font-size: 14px;
    }
    .mb-result-filters label {
      display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; cursor: pointer;
    }
    .search-meta:has(.mb-result-filters) { flex-wrap: wrap; height: auto; }
  `);
  const controls = document.createElement('span');
  controls.className = 'mb-result-filters';
  for (const [key, title] of [['mb-hide-sold-out', 'Hide sold out'], ['mb-hide-ebooks', 'Hide e-books']]) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.autocomplete = 'off';
    const apply = () => lists.forEach(list => list.classList.toggle(key, input.checked));
    try {
      input.checked = window.localStorage.getItem(key) === 'true';
    } catch {
      // Filtering still works when storage is unavailable.
    }
    apply();
    input.addEventListener('change', () => {
      apply();
      try {
        window.localStorage.setItem(key, String(input.checked));
      } catch (error) {
        console.warn('Could not save Melonbooks filter', error);
      }
    });
    label.append(input, title);
    controls.append(label);
  }
  if (anchor) anchor.after(controls);
  else lists[0].before(controls);
}

function installPageSizeControl(location, current, active) {
  let select = document.querySelector('#select_limit');
  if (!select) {
    const count = document.querySelector('.search-page .search-meta .search-val');
    if (!count) return;
    const label = document.createElement('label');
    label.textContent = 'Results per page ';
    select = document.createElement('select');
    select.add(new Option(String(NATIVE_LIMIT), String(NATIVE_LIMIT)));
    label.append(select);
    count.after(label);
  }

  const extendedValue = String(EXTENDED_LIMIT);
  if (!select.querySelector(`option[value="${extendedValue}"]`)) {
    select.add(new Option(extendedValue, extendedValue));
  }

  document.addEventListener('change', event => {
    if (event.target !== select) return;
    const limit = Number(select.value);
    if (limit !== EXTENDED_LIMIT && !active) return;

    event.stopImmediatePropagation();
    const extended = limit === EXTENDED_LIMIT;
    location.assign(searchUrl(current, 1, extended ? NATIVE_LIMIT : limit, extended));
  }, true);

  if (active) {
    select.value = extendedValue;
    select.removeAttribute('name');
  }
  return select.closest('label') || select;
}

function initSearchControls(location, current, active, start) {
  const anchor = installPageSizeControl(location, current, active);
  installFilters(anchor, document.querySelectorAll('.search-result .item-list, .search-page .item-list'));
  if (!active) return;
  const initial = readPage(document);
  preservePageSize();

  if (initial.list && initial.items.length && Number.isFinite(initial.total)) {
    loadGroup(current, start, initial);
  }
}

export const ExtendedSearchResultsModule = {
  id: MODULE_ID,
  name: 'Extended Search Results',
  lifecycle: 'document-start',

  matches(context) {
    return (context.route === 'melonbooks-search' && context.location.pathname === '/search/search.php') ||
      context.route === 'melonbooks-circle' ||
      (context.route === 'melonbooks-general' && context.location.pathname === '/maker/index.php');
  },

  init({ location }) {
    const current = new URL(location.href);
    if (current.pathname !== '/search/search.php') {
      onDomReady(() => installFilters(
        document.querySelector('.search-meta .search-val'),
        document.querySelectorAll('.search-page .item-list, .main-section .item-list')
      ));
      return;
    }
    const active = current.searchParams.get(PAGE_SIZE_PARAM) === String(EXTENDED_LIMIT);
    const limit = current.searchParams.get('disp_number');
    const requested = Math.max(1, Number.parseInt(current.searchParams.get('pageno'), 10) || 1);
    const start = Math.floor((requested - 1) / PAGES_PER_GROUP) * PAGES_PER_GROUP + 1;

    // Older links used the extended page number and disp_number=500.
    if (!active && limit === String(EXTENDED_LIMIT)) {
      location.replace(searchUrl(current, (requested - 1) * PAGES_PER_GROUP + 1, NATIVE_LIMIT, true));
      return;
    }
    if (active && (requested !== start || limit !== String(NATIVE_LIMIT))) {
      location.replace(searchUrl(current, start, NATIVE_LIMIT, true));
      return;
    }

    onDomReady(() => initSearchControls(location, current, active, start));
  }
};
