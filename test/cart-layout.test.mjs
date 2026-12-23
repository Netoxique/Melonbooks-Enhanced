import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { CartLayoutModule } from '../src/modules/cart-layout.js';
import { classifyRoute } from '../src/core/routing.js';

test('cart layout covers both cart views but skips later checkout steps', () => {
  assert.ok(CartLayoutModule.matches(classifyRoute('https://www.melonbooks.co.jp/clipboard/')));
  assert.ok(CartLayoutModule.matches(classifyRoute('https://www.melonbooks.co.jp/cart/')));
  assert.ok(CartLayoutModule.matches(classifyRoute('https://www.melonbooks.co.jp/cart/index.php')));
  assert.equal(CartLayoutModule.matches(classifyRoute('https://www.melonbooks.co.jp/cart/confirm.php')), false);
});

test('cart prices follow product IDs and preserve native controls', t => {
  const dom = new JSDOM(`
    <script>data = {"convertedItems":{"item1_code":"2","item1_price":1250,"item2_code":"1","item2_price":500}}</script>
    <div id="container"><div class="clip-items-list"><div class="clip-items-group">
      ${[1, 2, 3].map(id => `
        <div class="clip-item-cover" data-np-itemid="${id}">
          <div class="clip-item-cover-img"></div>
          <div class="clip-item-meta"><p class="item-state-new">発売開始</p><div class="clip-item-control"><input value="2"><a>削除</a></div></div>
        </div>`).join('')}
    </div></div></div>`);
  globalThis.document = dom.window.document;
  t.after(() => {
    delete globalThis.document;
    dom.window.close();
  });
  const controls = [...document.querySelectorAll('.clip-item-control')];
  CartLayoutModule.init();
  CartLayoutModule.init();
  assert.equal(document.querySelectorAll('.mbe-cart-price').length, 2);
  assert.equal(controls[0].querySelector('.mbe-cart-price').textContent, '500円');
  assert.equal(controls[1].querySelector('.mbe-cart-price').textContent, '1,250円');
  assert.equal(controls[2].querySelector('.mbe-cart-price'), null);
  assert.equal(document.querySelectorAll('.clip-item-cover-img .clip-item-meta .item-state-new').length, 3);
  assert.ok(controls.every(el => el.parentElement.matches('.clip-item-cover')));
  assert.ok(controls.every(el => el.isConnected && el.querySelector('input').value === '2'));
});

test('checkout keeps each native price and control in its release group', t => {
  const dom = new JSDOM(`<div id="container"><div class="clip-items-list">
    ${['Preorders', 'Available'].map((title, i) => `
      <div class="clip-items-group">
        <h3 class="page-headline">${title}</h3>
        <div class="clip-item-cover">
          <div class="clip-item-cover-img"></div>
          <div class="clip-item-meta">
            <h2>${title}</h2><p class="item-price">¥${i + 1}00</p>
            <div class="clip-item-control"><div class="select"><input></div></div>
          </div>
        </div>
      </div>`).join('')}
  </div></div>`);
  globalThis.document = dom.window.document;
  t.after(() => {
    delete globalThis.document;
    dom.window.close();
  });
  const prices = [...document.querySelectorAll('.item-price')];
  CartLayoutModule.init();
  CartLayoutModule.init();
  document.querySelectorAll('.clip-items-group').forEach((group, i) => {
    assert.equal(group.firstElementChild.textContent, group.querySelector('.clip-item-cover-img h2').textContent);
    assert.equal(group.querySelector('.clip-item-control > .mbe-cart-price'), prices[i]);
    assert.equal(group.querySelectorAll('.mbe-cart-price').length, 1);
  });
});
