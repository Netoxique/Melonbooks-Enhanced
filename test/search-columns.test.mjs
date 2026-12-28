import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createExecutionContext } from '../src/core/routing.js';
import { SearchColumnsModule as mod } from '../src/modules/search-columns.js';

test('thumbnail settings persist between listings and recover after removal', async t => {
  const storage = new Map();
  globalThis.GM_getValue = key => storage.get(key);
  globalThis.GM_setValue = (key, value) => storage.set(key, structuredClone(value));
  t.after(() => {
    for (const key of ['GM_getValue', 'GM_setValue', 'window', 'document', 'MutationObserver']) delete globalThis[key];
  });
  for (const path of ['/search/search.php', '/circle/index.php', '/maker/index.php']) {
    const { window } = new JSDOM(`
      <div class="utBReFvXjp-wrap">
        <div id="contents">
          <p class="breadcrumb"><a href="/">HOME</a></p>
          <div class="search-page"><div class="item-list"><ul><li></li></ul></div></div>
        </div>
        ${path.startsWith('/circle') ? '' : '<div class="utBReFvXjp-column-navi"></div>'}
      </div>`, {
      url: 'https://www.melonbooks.co.jp' + path
    });
    const { document, MutationObserver } = window;
    Object.assign(globalThis, { window, document, MutationObserver });
    const context = createExecutionContext(window.location);
    assert.ok(mod.matches(context));
    mod.init(context);
    await new Promise(resolve => setImmediate(resolve));
    const toggle = document.querySelector('#mbe-sidebar-toggle');
    const button = document.querySelector('#mb-column-adjuster-button');
    if (path.startsWith('/search')) {
      const glow = () => [toggle, button].map(el => el.classList.contains('mbe-glow-on'));
      assert.deepEqual(glow(), [true, true]);
      await new Promise(resolve => setTimeout(resolve, 750));
      assert.deepEqual(glow(), [false, false]);
      await new Promise(resolve => setTimeout(resolve, 700));
      assert.deepEqual(glow(), [true, true]);
      toggle.click();
      assert.deepEqual(glow(), [false, true]);
    }
    if (path.startsWith('/circle')) {
      assert.equal(toggle, null);
    } else {
      assert.equal(document.querySelector('.breadcrumb').firstElementChild, toggle);
      assert.equal(toggle.getAttribute('popovertarget'), document.querySelector('[popover]').id);
      assert.equal(toggle.classList.contains('mbe-unseen'), false);
    }
    button.remove();
    await Promise.resolve();
    assert.ok(button.isConnected);
    assert.equal(button.classList.contains('mbe-unseen'), path.startsWith('/search'));
    button.click();
    assert.equal(button.classList.contains('mbe-unseen'), false);
    const panel = document.querySelector('#mb-column-adjuster-panel');
    assert.equal(panel.hidden, false);
    const size = panel.querySelector('[name=size]');
    const picker = panel.querySelector('[name=columns]');
    assert.ok(button.querySelector('svg'));
    assert.equal(panel.querySelectorAll('input[type=range]').length, 2);
    assert.match(document.querySelector('#mbe-style-search-columns-ui').textContent, /gap: 5px/);
    if (path.startsWith('/search')) {
      size.value = 230;
      size.dispatchEvent(new window.Event('input', { bubbles: true }));
    }
    assert.ok(document.querySelector('#mbe-style-search-columns-dynamic'));
    assert.equal(size.value, path.startsWith('/maker') ? '160' : '230');
    if (path.startsWith('/circle')) {
      picker.value = 7;
      picker.dispatchEvent(new window.Event('input', { bubbles: true }));
    }
    if (path.startsWith('/maker')) {
      assert.equal(picker.value, '1');
      picker.value = 5;
      picker.dispatchEvent(new window.Event('input', { bubbles: true }));
      const style = document.querySelector('#mbe-style-search-columns-values');
      assert.ok(style.textContent.includes('repeat(5, minmax(0, 1fr))'));
      size.value = 180;
      size.dispatchEvent(new window.Event('input', { bubbles: true }));
      assert.ok(style.textContent.includes('repeat(auto-fill, min(100%, 180px))'));
      panel.querySelector('div:last-child button').click();
      assert.equal(size.value, '160');
      assert.equal(storage.get('mbe-maker-thumbnail-layout').size, 160);
      assert.equal(storage.get('mbe-thumbnail-layout').columns, 7);
    }
    window.close();
  }
});

test('recommendation grids do not activate thumbnail settings', () => {
  for (const path of ['/', '/detail/detail.php', '/cart/', '/mypage/history.php']) {
    assert.equal(mod.matches(createExecutionContext(new URL('https://www.melonbooks.co.jp' + path))), false);
  }
});
