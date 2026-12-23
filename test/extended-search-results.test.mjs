import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { ExtendedSearchResultsModule } from '../src/modules/extended-search-results.js';

const url = 'https://www.melonbooks.co.jp/search/search.php?name=test&disp_number=100&pageno=1';

function markup(page, nativeMenu, total = 5615) {
  const offset = (page - 1) * 100;
  const items = Array.from({ length: Math.min(100, total - offset) }, (_, i) =>
    `<li><div data-np-itemid="${offset + i + 1}"></div></li>`).join('');
  const controls = nativeMenu
    ? `<select id="select_limit"><option>100</option></select><p class="count-result">${total}件</p>`
    : `<div class="search-meta"><p class="search-val">${total}件</p></div>`;
  const query = nativeMenu ? `data-np-querystring="name=test&amp;o=${offset}&amp;limit=100"` : '';
  return `<div class="${nativeMenu ? 'search-result' : 'search-page ranking'}">
    <form id="form1"><input name="pageno" value="${page}"></form>
    ${controls}
    <div class="item-list" ${query}><ul>${items}</ul></div>
    <div class="pagenavi"><a class="current" title="${page}">${page}</a></div>
  </div>`;
}

async function openSearch(t, html, href) {
  const { window } = new JSDOM(html, { url: href });
  const keys = ['window', 'document', 'DOMParser', 'Option'];
  for (const key of keys) globalThis[key] = window[key];
  t.after(() => {
    for (const key of keys) delete globalThis[key];
    window.close();
  });
  await new Promise(resolve => window.addEventListener('load', resolve));
  const location = { href, assign: t.mock.fn() };
  ExtendedSearchResultsModule.init({ location });
  await Promise.resolve();
  return location;
}

test('alternate layout offers 500 and preserves filters when switching', async t => {
  const location = await openSearch(t, markup(1, false), url);
  const select = document.querySelector('.search-meta select');
  assert.equal(select.value, '100');
  select.value = '500';
  select.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.equal(location.assign.mock.calls[0].arguments[0], url + '&mb_page_size=500');
});

for (const nativeMenu of [true, false]) {
  test(`500 results and grouped navigation with native menu = ${nativeMenu}`, async t => {
    const pages = [];
    t.mock.method(globalThis, 'fetch', async requested => {
      const params = new URL(requested).searchParams;
      const page = Number(params.get('pageno'));
      pages.push(page);
      assert.equal(params.has('mb_page_size'), false);
      return { ok: true, url: requested, text: async () => markup(page, nativeMenu) };
    });
    t.mock.method(globalThis, 'setTimeout', callback => queueMicrotask(callback));
    const location = await openSearch(t, markup(1, nativeMenu), url + '&mb_page_size=500');
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(pages, [2, 3, 4, 5]);
    assert.equal(document.querySelectorAll('.item-list > ul > li').length, 500);
    const next = new URL(document.querySelector('.pagenavi-next').href);
    assert.equal(next.searchParams.get('pageno'), '6');
    assert.equal(next.searchParams.get('mb_page_size'), '500');
    assert.equal(document.querySelector('.pagenavi .current').textContent, '1');
    assert.match(document.querySelector('.pagenavi').textContent, /12 NEXT/);
    const select = document.querySelector('select');
    assert.equal(select.value, '500');
    select.value = '100';
    select.dispatchEvent(new window.Event('change', { bubbles: true }));
    assert.equal(location.assign.mock.calls[0].arguments[0], url);
  });
}

test('last partial group shows previous link and no next link', async t => {
  const href = url.replace('pageno=1', 'pageno=56') + '&mb_page_size=500';
  await openSearch(t, markup(56, false, 5560), href);
  assert.equal(document.querySelector('.pagenavi .current').textContent, '12');
  assert.match(document.querySelector('.pagenavi-prev').href, /pageno=51&mb_page_size=500/);
  assert.equal(document.querySelector('.pagenavi-next'), null);
});

test('sold-out badges without a resale button are filtered while preorders remain', async t => {
  await openSearch(t, markup(1, false, 2), url);
  const [sold, preorder] = document.querySelectorAll('.item-list > ul > li');
  sold.innerHTML = '<div class="item-state-wrapper"><p class="item-state item-state-cation">売り切れ</p></div>';
  preorder.innerHTML = '<a class="to_cart reserve">予約</a>';
  const stock = document.querySelector('.mb-result-filters input');
  stock.click();
  assert.equal(window.getComputedStyle(sold).display, 'none');
  assert.notEqual(window.getComputedStyle(preorder).display, 'none');
  stock.click();
  assert.notEqual(window.getComputedStyle(sold).display, 'none');
});

test('filters combine, restore saved choices and cover appended cards without navigation', async t => {
  const location = await openSearch(t, markup(1, false, 3), url);
  const list = document.querySelector('.item-list ul');
  const [sold, ebook, physical] = list.children;
  sold.innerHTML = '<a class="to_request resale_request">再販希望</a>';
  ebook.innerHTML = '<a class="to_cart dl_to_wish">電子カート</a>';
  const hidden = item => window.getComputedStyle(item).display === 'none';
  const [stock, digital] = document.querySelectorAll('.mb-result-filters input');
  assert.equal(stock.checked || digital.checked, false);
  stock.click();
  assert.ok(hidden(sold) && !hidden(ebook));
  digital.click();
  list.append(ebook.cloneNode(true));
  assert.ok(hidden(sold) && hidden(ebook) && hidden(list.lastChild) && !hidden(physical));
  stock.click();
  assert.ok(!hidden(sold) && hidden(ebook));
  assert.equal(location.assign.mock.callCount(), 0);

  document.body.innerHTML = '<div class="search-page"><div class="search-meta"><p class="search-val">1件</p></div><div class="item-list"><ul><li><a class="dl_to_wish">電子カート</a></li></ul></div></div>';
  ExtendedSearchResultsModule.init({ location: new URL('/circle/index.php', url) });
  await Promise.resolve();
  assert.deepEqual([...document.querySelectorAll('.mb-result-filters input')].map(x => x.checked), [false, true]);
  assert.ok(hidden(document.querySelector('li')));
  assert.equal(document.querySelector('select'), null);
});
