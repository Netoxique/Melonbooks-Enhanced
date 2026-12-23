import { injectStyle } from '../core/styles.js';

const CART_CSS = `
  #container.mbe-cart, #container.mbe-cart :is(.utBReFvXjp-wrap, .utBReFvXjp-column-main, #contents, .my-page) {
    box-sizing: border-box;
    width: 100% !important;
    max-width: none !important;
    min-width: 0 !important;
    margin-inline: 0;
    padding-inline: 0;
  }

  #container.mbe-cart { padding-inline: clamp(8px, 1vw, 20px); }
  .mbe-cart .my-page .clip-items { padding-inline: 0; }

  .mbe-cart .clip-items-list .clip-items-group {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 204px), 1fr));
    gap: 16px;
    padding: 0;
    min-width: 0;
  }

  .mbe-cart .clip-items-list .clip-items-group::after { content: none; }
  .mbe-cart .clip-items-group > :not(.clip-item-cover) { grid-column: 1 / -1; }

  .mbe-cart .clip-items-list .clip-items-group > .clip-item-cover {
    display: flex;
    flex-direction: column;
    min-width: 0;
    height: auto;
    margin: 0 !important;
    border: 1px solid #deded6;
    border-radius: 8px;
  }

  .mbe-cart .clip-item-cover .clip-item-cover-img {
    width: 100%;
    min-height: 0;
    height: auto;
    aspect-ratio: 3 / 4;
    margin: 0;
    background: #f6f6f3;
    border-radius: 8px 8px 0 0;
  }

  .mbe-cart .clip-item-cover-img > a,
  .mbe-cart .clip-item-cover-img > a img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    border-radius: inherit;
  }

  .mbe-cart .clip-item-cover-img > a { position: absolute; inset: 0; }

  .mbe-cart .clip-items-list .clip-item-cover .clip-item-cover-img > .clip-item-meta {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    overflow: auto;
    padding: 10px;
    border: 0;
    border-radius: inherit;
    background: rgba(0, 0, 0, 0.68);
    color: white;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.15s ease;
  }

  #container.mbe-cart .clip-item-cover-img:is(:hover, :focus-within) > .clip-item-meta {
    opacity: 1;
  }

  .mbe-cart .clip-item-cover-img:is(:hover, :focus-within) .clip-item-meta a {
    pointer-events: auto;
  }

  .mbe-cart .clip-item-cover-img .clip-item-meta a { color: white !important; }
  .mbe-cart .clip-item-cover-img .clip-item-meta a:hover { text-decoration: underline; }
  .mbe-cart .clip-items-list .clip-item-cover .clip-item-meta .clip-item-ttl {
    white-space: normal;
    overflow-wrap: anywhere;
    margin: 0;
    font-weight: bold;
    font-size: 14px;
    line-height: 1.45;
  }

  .mbe-cart .clip-item-meta .item-state-wrapper { margin-top: auto; flex-wrap: wrap; }
  .mbe-cart .mbe-cart-price {
    margin: 0 auto 0 0;
    font-weight: bold;
    font-size: 15px;
    color: #bc2343;
    white-space: nowrap;
  }

  #container.mbe-cart .clip-item-cover .clip-item-control {
    position: static;
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    align-items: center;
    justify-content: flex-end;
    background: transparent;
    padding: 6px;
  }

  #container.mbe-cart .clip-item-control .select {
    padding: 0;
    display: flex;
    align-items: center;
    font-size: 0;
  }

  #container.mbe-cart .clip-item-control .cleargix { display: flex; flex-direction: row-reverse; }
  #container.mbe-cart .clip-item-control input {
    margin: 0 3px 0 0;
    padding: 0;
    width: 24px;
    height: 24px;
    font-size: 13px;
    box-sizing: border-box;
  }
  #container.mbe-cart .clip-item-control .cleargix a {
    width: 24px;
    height: 24px;
    line-height: 22px;
    box-sizing: border-box;
    font-size: 15px;
  }

  #container.mbe-cart .clip-item-control .delete { flex: 0 0 auto; }
  #container.mbe-cart .clip-item-control .delete a {
    margin: 0;
    height: 24px;
    line-height: 24px;
    padding-inline: 4px;
    color: #ad2840;
    border-radius: 4px;
    font-size: 12px;
  }
  #container.mbe-cart .clip-item-control .delete a:hover { background: #fff0f1; }

  @media (hover: none) {
    .mbe-cart .clip-items-list .clip-item-cover .clip-item-cover-img > .clip-item-meta {
      inset: auto 0 0;
      height: auto;
      max-height: 55%;
      opacity: 1;
      padding: 5px;
      pointer-events: auto;
    }
  }

  @media (max-width: 600px) {
    .mbe-cart .clip-items-list .clip-items-group {
      gap: 8px;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    #container.mbe-cart .clip-item-cover .clip-item-control { padding: 4px; gap: 2px; }
    .mbe-cart .mbe-cart-price { font-size: 12px; }
    #container.mbe-cart .clip-item-control .delete { flex: 1 0 100%; }
    #container.mbe-cart .clip-item-control .delete a { background: #fff0f1; }
  }
`;

// Read only the flat JSON fragment, without executing inline page scripts.
function readPrices() {
  const prices = new Map();
  for (const script of document.querySelectorAll('script:not([src])')) {
    const match = script.textContent.match(/"convertedItems"\s*:\s*(\{[^{}]*\})/);
    if (!match) continue;
    let items;
    try {
      items = JSON.parse(match[1]);
    } catch {
      continue;
    }
    for (const [key, id] of Object.entries(items)) {
      const prefix = key.match(/^(item\d+)_code$/)?.[1];
      if (!prefix) continue;
      const price = items[prefix + '_price'];
      if (Number.isSafeInteger(price) && price >= 0) prices.set(String(id), price);
    }
  }
  return prices;
}

export const CartLayoutModule = {
  id: 'cart-layout',
  lifecycle: 'document-end',
  matches({ route, location }) {
    return route === 'melonbooks-cart' &&
      /^\/(?:clipboard(?:\/|\.php$)|cart\/(?:index\.php)?$)/.test(location.pathname);
  },
  init() {
    const container = document.querySelector('#container');
    if (!container?.querySelector('.clip-items-list .clip-items-group')) return;
    container.classList.add('mbe-cart');
    injectStyle(this.id, CART_CSS);

    const prices = readPrices();
    for (const card of container.querySelectorAll('.clip-items-group > .clip-item-cover')) {
      const price = prices.get(card.dataset.npItemid);
      const controls = card.querySelector('.clip-item-control');
      const image = card.querySelector('.clip-item-cover-img');
      const meta = card.querySelector(':scope > .clip-item-meta');
      // Checkout supplies the displayed price directly, including any discounts.
      const nativePrice = meta?.querySelector(':scope > .item-price');
      if (nativePrice && controls) {
        nativePrice.classList.add('mbe-cart-price');
        controls.prepend(nativePrice);
      }
      if (image && meta && controls) {
        meta.after(controls);
        image.append(meta);
        controls.querySelector('input')?.setAttribute('aria-label', '個数');
      }
      if (price === undefined || !controls || card.querySelector('.mbe-cart-price')) continue;

      const label = document.createElement('span');
      label.className = 'mbe-cart-price';
      label.textContent = price.toLocaleString('ja-JP') + '円';
      controls.prepend(label);
    }
  }
};
