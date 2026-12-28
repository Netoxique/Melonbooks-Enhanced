import { injectStyle } from '../core/styles.js';
import { onDomReady } from '../core/lifecycle.js';

const MAKER_KEY = 'mbe-maker-thumbnail-layout';
const KEY = 'mbe-thumbnail-layout';
const FIELDS = [
  ['size', 'Thumbnail size', 80, 320, 160],
  ['margin', 'Page margins', 0, 80, 8]
];
const GAP = 5;
const GRID = '.search-page .item-list > ul';
const BUTTON = 'mb-column-adjuster-button';
const PANEL = 'mb-column-adjuster-panel';

function readSettings(key) {
  try {
    return typeof GM_getValue === 'function'
      ? GM_getValue(key, {})
      : JSON.parse(localStorage.getItem(key) || '{}');
  } catch {
    return {};
  }
}

function normalize(saved) {
  const settings = Object.fromEntries(FIELDS.map(([key, , min, max, initial]) => {
    const value = saved?.[key];
    return [key, Number.isInteger(value) && value >= min && value <= max ? value : initial];
  }));
  if (Number.isSafeInteger(saved?.columns) && saved.columns > 0) settings.columns = saved.columns;
  return settings;
}

const SEARCH_FILTER_CSS = `
  #search_console .search__head {
    padding-block: 5px;
  }

  #search_console .search__body {
    gap: 6px;
    padding: 6px 10px 8px;
  }

  #search_console .search-row {
    gap: 6px;
    padding-block-end: 6px;
  }

  #search_console .search-row__label {
    padding-block-start: 2px;
  }

  #search_console .search-row__label::before {
    height: 16px;
  }

  #search_console :is(.accordion__body, .check-section, .search-row__controls, .choice-group, .range) {
    gap: 6px;
  }

  #search_console .accordion__header {
    height: 36px;
    padding-inline: 10px;
  }

  #search_console .accordion__body {
    margin-block-start: 4px;
  }

  #search_console .check-section {
    padding-block-end: 6px;
  }

  #search_console .check-section__list {
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 156px), 1fr));
    gap: 2px 6px;
  }

  #search_console .check {
    width: auto;
    min-height: 28px;
    padding: 3px 4px;
  }

  #search_console :is(.choice, .textfield, .datefield, .search__submit) {
    height: 32px;
  }

  #search_console .choice {
    padding-inline: 10px;
  }

  #search_console .range {
    flex-wrap: wrap;
  }

  #search_console .search__submit {
    line-height: 32px;
  }
`;

const LISTING_LAYOUT = `
    html, body,
    #container,
    .container_otherpage,
    .utBReFvXjp-wrap,
    .utBReFvXjp-wrap_otherpage,
    .utBReFvXjp-column-main,
    #contents,
    .search-page,
    .item-list {
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
    }

    #container,
    .container_otherpage,
    .utBReFvXjp-wrap,
    .utBReFvXjp-wrap_otherpage,
    .utBReFvXjp-column-main,
    .search-page,
    .item-list {
        padding-inline: 0 !important;
        box-sizing: border-box !important;
    }

    #contents {
        box-sizing: border-box !important;
        padding-inline: var(--mbe-margin) !important;
    }

    .search-detail .search-page {
        padding-bottom: 8px !important;
    }

    .search-result .search-results_item-area {
        width: 100% !important;
    }

    .search-result .search-results_item-area .field-group {
        padding-bottom: 6px !important;
    } `;

const SIDEBAR_CSS = `
  .utBReFvXjp-column-navi { display: none !important; }
  #mbe-sidebar-toggle, #mbe-sidebar-close {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    vertical-align: middle;
    border: 1px solid #208643;
    border-radius: 7px;
    background: #fff;
    color: #176932;
    padding: 0 10px;
    height: 26px;
    font: 600 13px/1 system-ui, sans-serif;
    cursor: pointer;
  }
  #mbe-sidebar-toggle { margin: 0 12px 0 -10px; }
  #mbe-sidebar-toggle:hover, #mbe-sidebar-close:hover { background: #edf8ee; }
  :is(#mbe-sidebar-toggle, #${BUTTON}).mbe-unseen {
    box-shadow: none !important;
    transition: none !important;
  }
  :is(#mbe-sidebar-toggle, #${BUTTON}).mbe-unseen.mbe-glow-on {
    box-shadow: 0 0 8px 2px #5bd873cc !important;
  }
  .utBReFvXjp-wrap .utBReFvXjp-column-navi[popover] {
    position: fixed;
    inset: 0 auto 0 0;
    margin: 0;
    padding: 12px 16px;
    width: min(250px, 95vw);
    height: 100%;
    max-height: none;
    box-sizing: border-box;
    overflow: auto;
    overscroll-behavior: contain;
    background: white;
    border: 0;
    box-shadow: 4px 0 24px #0003;
    transform: translateX(-105%);
    transition: transform .22s ease, display .22s allow-discrete, overlay .22s allow-discrete;
  }
  .utBReFvXjp-wrap .utBReFvXjp-column-navi:popover-open {
    display: block !important;
    transform: translateX(0);
  }
  @starting-style {
    .utBReFvXjp-wrap .utBReFvXjp-column-navi:popover-open { transform: translateX(-105%); }
  }
  #mbe-sidebar-close { position: sticky; top: 0; z-index: 2; }
  @media (prefers-reduced-motion: reduce) {
    .utBReFvXjp-wrap .utBReFvXjp-column-navi[popover] { transition: none; }
  }
`;

function mountSidebar() {
  const sidebar = document.querySelector('.utBReFvXjp-wrap .utBReFvXjp-column-navi');
  const breadcrumb = document.querySelector('#contents .breadcrumb');
  if (!sidebar || !breadcrumb || document.getElementById('mbe-sidebar-toggle')) return;

  sidebar.id ||= 'mbe-sidebar';
  sidebar.setAttribute('popover', 'auto');
  const toggle = document.createElement('button');
  toggle.id = 'mbe-sidebar-toggle';
  toggle.type = 'button';
  toggle.setAttribute('popovertarget', sidebar.id);
  toggle.innerHTML = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="1" y="2" width="14" height="12" rx="2"/><path d="M6 2v12"/></svg>Sidebar';
  breadcrumb.prepend(toggle);
  const close = document.createElement('button');
  close.id = 'mbe-sidebar-close';
  close.type = 'button';
  close.textContent = '× Close sidebar';
  close.setAttribute('popovertarget', sidebar.id);
  close.setAttribute('popovertargetaction', 'hide');
  sidebar.prepend(close);
  blinkUntilClicked(toggle, 'mbe-sidebar-seen');
}

function blinkUntilClicked(toggle, key) {
  try {
    const seen = typeof GM_getValue === 'function'
      ? GM_getValue(key, false)
      : localStorage.getItem(key);
    if (seen) return;
  } catch { /* Keep the hint available without storage. */ }
  toggle.classList.add('mbe-unseen', 'mbe-glow-on');
  const timer = window.setInterval(() => {
    toggle.classList.toggle('mbe-glow-on');
  }, 700);
  toggle.addEventListener('click', () => {
    window.clearInterval(timer);
    toggle.classList.remove('mbe-unseen', 'mbe-glow-on');
    try {
      if (typeof GM_setValue === 'function') GM_setValue(key, true);
      else localStorage.setItem(key, '1');
    } catch { /* The hint stays dismissed for this page. */ }
  }, { once: true });
}

const CSS = `
  #${BUTTON}, #${PANEL} {
    position: fixed !important;
    left: 16px;
    bottom: 16px;
    z-index: 2147483647;
    box-sizing: border-box;
    background: white;
    color: #24352a;
    border: 1px solid #b6cbbb;
    border-radius: 16px;
    box-shadow: 0 3px 16px #152c2030;
    font: 14px/1.4 system-ui, sans-serif;
    padding: 10px 16px;
  }
  #${BUTTON} { padding: 10px; color: #176932; }
  #${BUTTON} svg { display: block; }
  #${BUTTON}, #${PANEL} button { cursor: pointer; }
  #${BUTTON}:hover, #${PANEL} button:hover { background: #edf8ee; }
  #${PANEL} {
    bottom: 68px;
    width: min(310px, 100vw - 32px);
    max-height: calc(100vh - 84px);
    overflow: auto;
    padding: 16px;
  }
  #${PANEL}[hidden] { display: none !important; }
  #${PANEL} div { display: flex; justify-content: space-between; align-items: center; }
  #${PANEL} button { color: #176932; padding: 4px 8px; border: 0; background: transparent; font: inherit; }
  #${PANEL} label { display: block; margin: 12px 0; }
  #${PANEL} output { float: right; font-variant-numeric: tabular-nums; }
  #${PANEL} input { width: 100%; display: block; margin: 6px 0; accent-color: #208643; }

  #${PANEL} label:has(input[type=number]) { display: flex; align-items: center; justify-content: space-between; }
  #${PANEL} input[type=number] { width: 76px; padding: 5px; border: 1px solid #b6cbbb; border-radius: 6px; font: inherit; }
  ${GRID} {
    display: grid !important;
    grid-template-columns: var(--mbe-tracks) !important;
    gap: ${GAP}px !important;
    justify-content: center !important;
    width: 100% !important;
    max-width: none !important;
    padding: 0 !important;
    margin: 0 !important;
  }
  ${GRID}::before, ${GRID}::after, ${GRID} > li.item-list__placeholder { display: none !important; }
  ${GRID} > li {
    width: 100% !important;
    max-width: none !important;
    min-width: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    box-sizing: border-box !important;
    display: flex !important;
    flex-direction: column !important;
  }
  ${GRID} > li :is(.item-image, .item-thumbnail, .item-meta),
  ${GRID} > li .item-image .item-thumbnail img {
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }
  ${GRID} > li .item-image .item-thumbnail img {
    height: auto !important;
    object-fit: contain !important;
  }
`;

function apply(settings) {
  const tracks = settings.columns
    ? `repeat(${settings.columns}, minmax(0, 1fr))`
    : `repeat(auto-fill, min(100%, ${settings.size}px))`;
  injectStyle('search-columns-values', `
    :root { --mbe-tracks: ${tracks}; --mbe-margin: ${settings.margin}px; }
  `);
}

function mount(settings, key) {
  const grid = document.querySelector(GRID);
  if (!grid || document.getElementById(BUTTON)) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.id = BUTTON;
  blinkUntilClicked(button, 'mbe-thumbnails-seen');
  button.setAttribute('aria-controls', PANEL);
  button.title = 'Thumbnail settings';
  button.setAttribute('aria-label', button.title);
  button.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <rect x="2" y="2" width="8" height="8" rx="2"/><rect x="14" y="2" width="8" height="8" rx="2"/>
    <rect x="2" y="14" width="8" height="8" rx="2"/><rect x="14" y="14" width="8" height="8" rx="2"/>
  </svg>`;
  const panel = document.createElement('section');
  panel.id = PANEL;
  panel.setAttribute('aria-label', 'Thumbnail settings');
  panel.innerHTML = `
    <div><strong>Thumbnail settings</strong><button type="button" aria-label="Close">×</button></div>
    <label>Items per row<input type="number" name="columns" min="1" step="1" required></label>
    ${FIELDS.map(([key, label, min, max]) => `
      <label>${label}<output></output>
        <input type="range" name="${key}" min="${min}" max="${max}" aria-label="${label}">
      </label>`).join('')}
    <div><span></span><button type="button">Reset</button></div>
  `;

  function toggle(open) {
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    if (open) panel.querySelector('input').focus();
  }
  toggle(false);
  button.onclick = () => toggle(panel.hidden);
  const [close, reset] = panel.querySelectorAll('button');
  close.onclick = () => { toggle(false); button.focus(); };
  panel.onkeydown = event => {
    if (event.key === 'Escape') close.click();
  };

  const picker = panel.querySelector('[name=columns]');
  const size = panel.querySelector('[name=size]');
  function count() {
    const width = grid.clientWidth;
    const columns = settings.columns ?? Math.max(1, Math.floor((width + GAP) / (settings.size + GAP)));
    if (picker.valueAsNumber !== columns) picker.value = columns;
    const pixels = settings.columns && width
      ? Math.max(0, Math.round((width + GAP) / columns - GAP))
      : settings.size;
    size.value = pixels;
    size.previousElementSibling.value = pixels + ' px';
    panel.querySelector('span').textContent = settings.columns ? 'Fit to row' : 'Automatic columns';
  }

  function render() {
    for (const input of panel.querySelectorAll('input[type=range]')) {
      input.value = settings[input.name];
      input.previousElementSibling.value = input.value + ' px';
    }
    count();
  }

  function update(next, save) {
    settings = normalize(next);
    apply(settings);
    render();
    if (!save) return;
    try {
      if (typeof GM_setValue === 'function') GM_setValue(key, settings);
      else localStorage.setItem(key, JSON.stringify(settings));
    } catch (error) {
      console.warn('Unable to save thumbnail settings', error);
    }
  }
  panel.oninput = ({ target }) => {
    if (!target.validity.valid) return;
    const next = { ...settings, [target.name]: target.valueAsNumber };
    if (target === size) delete next.columns;
    update(next, true);
  };
  picker.onblur = count;
  reset.onclick = () => update({}, true);
  if (typeof GM_addValueChangeListener === 'function') {
    GM_addValueChangeListener(key, (_, old, next, remote) => {
      if (remote) update(next, false);
    });
  } else {
    window.addEventListener('storage', event => {
      if (event.key === key) update(readSettings(key), false);
    });
  }

  const body = document.body;
  function restore() {
    if (!body.isConnected) return;
    if (!button.isConnected) body.append(button);
    if (!panel.isConnected) body.append(panel);
  }
  restore();
  new MutationObserver(restore).observe(document.body, { childList: true });
  if (typeof ResizeObserver === 'function') new ResizeObserver(count).observe(grid);
  render();
}

export const SearchColumnsModule = {
  id: 'search-columns',
  name: 'Thumbnail settings',
  lifecycle: 'document-start',

  matches({ route, location }) {
    return route === 'melonbooks-search' || route === 'melonbooks-circle'
      || (route === 'melonbooks-general' && location.pathname.startsWith('/maker/'));
  },

  init({ route, location }) {
    const key = route === 'melonbooks-general' && location.pathname.startsWith('/maker/') ? MAKER_KEY : KEY;
    if (route === 'melonbooks-search') injectStyle('search-filter-spacing', SEARCH_FILTER_CSS);
    injectStyle('search-columns-dynamic', LISTING_LAYOUT);
    injectStyle('listing-sidebar', SIDEBAR_CSS);
    onDomReady(mountSidebar);
    injectStyle('search-columns-ui', CSS);
    apply(normalize(readSettings(key)));
    onDomReady(() => mount(normalize(readSettings(key)), key));
  }
};
