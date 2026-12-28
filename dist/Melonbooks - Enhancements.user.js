// ==UserScript==
// @name         Melonbooks - Enhancements
// @namespace    https://github.com/Netoxique/Melonbooks-Enhanced
// @version      1.6.0
// @description  Comprehensive enhancements for Melonbooks browsing, shopping, layout, and library management.
// @author       Netoxique
// @icon         https://raw.githubusercontent.com/Netoxique/Melonbooks-Enhanced/main/images/favicon.png
// @match        https://*.melonbooks.co.jp/*
// @match        https://melonbooks.co.jp/*
// @match        http://www.melonbooks.co.jp/mypage/history.php*
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_registerMenuCommand
// @run-at       document-start
// @updateURL    https://raw.githubusercontent.com/Netoxique/Melonbooks-Enhanced/main/dist/Melonbooks%20-%20Enhancements.user.js
// @downloadURL  https://raw.githubusercontent.com/Netoxique/Melonbooks-Enhanced/main/dist/Melonbooks%20-%20Enhancements.user.js
// ==/UserScript==

// GENERATED FILE. DO NOT EDIT DIRECTLY.
// Edit files under src/ and run the build.

(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // src/script-info.js
  var ScriptInfo = class {
  };
  __publicField(ScriptInfo, "name", "Melonbooks - Enhancements");
  __publicField(ScriptInfo, "namespace", "https://github.com/Netoxique/Melonbooks-Enhanced");
  __publicField(ScriptInfo, "version", "1.6.0");
  __publicField(ScriptInfo, "description", "Comprehensive enhancements for Melonbooks browsing, shopping, layout, and library management.");
  __publicField(ScriptInfo, "author", "Netoxique");

  // src/core/errors.js
  var PREFIX = "[Melonbooks Enhancements]";
  var _Logger = class _Logger {
    static setDebug(enabled) {
      _Logger.debugMode = Boolean(enabled);
    }
    static log(...args) {
      console.log(PREFIX, ...args);
    }
    static info(...args) {
      console.info(PREFIX, ...args);
    }
    static warn(...args) {
      console.warn(PREFIX, ...args);
    }
    static error(...args) {
      console.error(PREFIX, ...args);
    }
    static debug(...args) {
      if (_Logger.debugMode) {
        console.debug(PREFIX, ...args);
      }
    }
    static moduleError(moduleId, message, error) {
      console.error(`${PREFIX}[${moduleId}] ${message}`, error);
    }
    static moduleWarn(moduleId, ...args) {
      console.warn(`${PREFIX}[${moduleId}]`, ...args);
    }
    static moduleDebug(moduleId, ...args) {
      if (_Logger.debugMode) {
        console.debug(`${PREFIX}[${moduleId}]`, ...args);
      }
    }
  };
  __publicField(_Logger, "debugMode", false);
  var Logger = _Logger;
  function withErrorBoundary(moduleId, fn) {
    return function wrapped(...args) {
      try {
        const result = fn.apply(this, args);
        if (result && typeof result.catch === "function") {
          return result.catch((err) => {
            Logger.moduleError(moduleId, "Unhandled promise rejection in module execution:", err);
          });
        }
        return result;
      } catch (err) {
        Logger.moduleError(moduleId, "Unhandled exception in module execution:", err);
      }
    };
  }

  // src/core/storage.js
  var SETTINGS_KEY = "melonbooks_enhanced_settings";
  var DEFAULT_SETTINGS = {
    debug: false,
    modules: {
      "force-detail-thumbnails": true,
      "cart-duplicate-warning": true,
      "heading-translator": false,
      "product-info-layout": true,
      "search-columns": true,
      "extended-search-results": true,
      "force-listing-images": true,
      "listing-hover": true,
      "orders-grid-infinite-scroll": true,
      "favorite-circle-toggle": true,
      "favorite-author-toggle": true,
      "wishlist-toggle": true,
      "favorite-authors-infinite-scroll": true,
      "wishlist-infinite-scroll": true,
      "vpn-link-handler": true
    }
  };
  var Settings = class _Settings {
    static load() {
      try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            ...DEFAULT_SETTINGS,
            ...parsed,
            modules: {
              ...DEFAULT_SETTINGS.modules,
              ...parsed.modules || {}
            }
          };
        }
      } catch {
      }
      return JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    }
    static save(settings) {
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      } catch (e) {
        console.warn("[Melonbooks Enhancements] Failed to save settings to localStorage:", e);
      }
    }
    static isModuleEnabled(moduleId) {
      const settings = _Settings.load();
      if (settings.modules && moduleId in settings.modules) {
        return Boolean(settings.modules[moduleId]);
      }
      return true;
    }
    static setModuleEnabled(moduleId, enabled) {
      const settings = _Settings.load();
      settings.modules[moduleId] = Boolean(enabled);
      _Settings.save(settings);
    }
    static isDebugEnabled() {
      const settings = _Settings.load();
      return Boolean(settings.debug);
    }
    static setDebugEnabled(enabled) {
      const settings = _Settings.load();
      settings.debug = Boolean(enabled);
      _Settings.save(settings);
    }
  };

  // src/core/routing.js
  function isOutlook(location = window.location) {
    const host = location.hostname.toLowerCase();
    return host === "outlook.office.com" || host === "outlook.live.com";
  }
  function isMelonbooks(location = window.location) {
    const host = location.hostname.toLowerCase();
    return host === "melonbooks.co.jp" || host.endsWith(".melonbooks.co.jp");
  }
  function getRoute(location = window.location) {
    if (isOutlook(location)) {
      return "outlook";
    }
    if (!isMelonbooks(location)) {
      return "unknown";
    }
    const path = location.pathname.toLowerCase();
    if (path.startsWith("/search/") || path.includes("search.php")) {
      return "melonbooks-search";
    }
    if (path.startsWith("/detail/") || path.includes("/products/detail.php") || path.includes("detail.php")) {
      return "melonbooks-product";
    }
    if (path.startsWith("/clipboard/") || path.includes("clipboard.php") || path.includes("/cart/")) {
      return "melonbooks-cart";
    }
    if (path.includes("history.php")) {
      return "melonbooks-orders";
    }
    if (path.includes("favorite_author.php")) {
      return "melonbooks-favorite-authors";
    }
    if (path.includes("favorite.php")) {
      return "melonbooks-wishlist";
    }
    if (path.startsWith("/circle/")) {
      return "melonbooks-circle";
    }
    if (path.startsWith("/tags/")) {
      return "melonbooks-tags";
    }
    return "melonbooks-general";
  }
  function createExecutionContext(location = window.location) {
    return {
      location,
      route: getRoute(location),
      isMelonbooks: isMelonbooks(location),
      isOutlook: isOutlook(location)
    };
  }

  // src/core/lifecycle.js
  function onDocumentStart(callback) {
    try {
      callback();
    } catch (error) {
      console.error("[Melonbooks Enhancements][lifecycle] Error in onDocumentStart callback:", error);
    }
  }
  function onBodyReady(callback) {
    const run = () => {
      queueMicrotask(() => {
        try {
          callback();
        } catch (error) {
          console.error("[Melonbooks Enhancements][lifecycle] Error in onBodyReady callback:", error);
        }
      });
    };
    if (document.body) {
      run();
      return;
    }
    const observer = new MutationObserver(() => {
      if (!document.body) return;
      observer.disconnect();
      run();
    });
    observer.observe(document, {
      childList: true,
      subtree: true
    });
  }
  function onDomReady(callback) {
    if (document.readyState === "interactive" || document.readyState === "complete") {
      queueMicrotask(() => {
        try {
          callback();
        } catch (error) {
          console.error("[Melonbooks Enhancements][lifecycle] Error in onDomReady callback:", error);
        }
      });
    } else {
      const handler = () => {
        document.removeEventListener("DOMContentLoaded", handler);
        try {
          callback();
        } catch (error) {
          console.error("[Melonbooks Enhancements][lifecycle] Error in onDomReady callback:", error);
        }
      };
      document.addEventListener("DOMContentLoaded", handler);
    }
  }
  function onDocumentEnd(callback) {
    onDomReady(callback);
  }
  function onDocumentIdle(callback) {
    const runIdle = () => {
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(() => {
          try {
            callback();
          } catch (error) {
            console.error("[Melonbooks Enhancements][lifecycle] Error in onDocumentIdle callback:", error);
          }
        }, { timeout: 250 });
      } else {
        setTimeout(() => {
          try {
            callback();
          } catch (error) {
            console.error("[Melonbooks Enhancements][lifecycle] Error in onDocumentIdle callback:", error);
          }
        }, 0);
      }
    };
    onDomReady(runIdle);
  }
  function runAt(timing, callback) {
    switch (timing) {
      case "document-start":
        onDocumentStart(callback);
        break;
      case "document-end":
        onDocumentEnd(callback);
        break;
      case "document-idle":
      case "idle":
      case "default":
        onDocumentIdle(callback);
        break;
      case "dom-ready":
        onBodyReady(callback);
        break;
      default:
        onBodyReady(callback);
        break;
    }
  }

  // src/core/dom.js
  var documentElementSubscriptions = /* @__PURE__ */ new Set();
  var documentElementObserver = null;
  function collectMatchesFromNode(node, selector, matches) {
    if (!(node instanceof Element)) return;
    if (node.matches(selector)) {
      matches.add(node);
    }
    node.querySelectorAll(selector).forEach((el) => matches.add(el));
  }
  function ensureDocumentElementObserver() {
    if (documentElementObserver) return;
    documentElementObserver = new MutationObserver((mutations) => {
      for (const subscription of [...documentElementSubscriptions]) {
        const matches = /* @__PURE__ */ new Set();
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            collectMatchesFromNode(node, subscription.selector, matches);
          }
        }
        for (const element of matches) {
          if (subscription.seen.has(element)) continue;
          subscription.seen.add(element);
          subscription.callback(element);
          if (subscription.once) {
            subscription.disconnect();
            break;
          }
        }
      }
    });
    documentElementObserver.observe(document, {
      childList: true,
      subtree: true
    });
  }
  function observeElements(selector, callback, options = {}) {
    const {
      root = document,
      once = false,
      includeExisting = true
    } = options;
    const seen = /* @__PURE__ */ new WeakSet();
    let disconnected = false;
    let localObserver = null;
    const subscription = {
      selector,
      callback,
      once,
      seen,
      disconnect() {
        if (disconnected) return;
        disconnected = true;
        documentElementSubscriptions.delete(subscription);
        if (localObserver) {
          localObserver.disconnect();
          localObserver = null;
        }
      }
    };
    function processElement(element) {
      if (!(element instanceof Element) || seen.has(element)) return false;
      seen.add(element);
      callback(element);
      if (once) {
        subscription.disconnect();
      }
      return true;
    }
    if (includeExisting && root.querySelectorAll) {
      const existing = Array.from(root.querySelectorAll(selector));
      for (const element of existing) {
        processElement(element);
        if (once && disconnected) break;
      }
    }
    if (!disconnected) {
      if (root === document) {
        documentElementSubscriptions.add(subscription);
        ensureDocumentElementObserver();
      } else if (root instanceof Element || root instanceof DocumentFragment) {
        localObserver = new MutationObserver((mutations) => {
          const matches = /* @__PURE__ */ new Set();
          for (const mutation of mutations) {
            for (const node of mutation.addedNodes) {
              collectMatchesFromNode(node, selector, matches);
            }
          }
          for (const element of matches) {
            processElement(element);
            if (once && disconnected) break;
          }
        });
        localObserver.observe(root, { childList: true, subtree: true });
      }
    }
    return subscription.disconnect;
  }

  // src/modules/force-detail-thumbnails.js
  var THUMBNAIL_SELECTOR = 'img[src*="now_printing.jpeg"][data-src]';
  var ForceDetailThumbnailsModule = {
    id: "force-detail-thumbnails",
    name: "Force Detail Thumbnails",
    lifecycle: "document-start",
    matches(context) {
      return context.route === "melonbooks-product" || /^\/(?:detail\/|products\/detail\.php)/.test(context.location.pathname);
    },
    init() {
      observeElements(THUMBNAIL_SELECTOR, (img) => {
        if (!(img instanceof HTMLImageElement)) return;
        const originalSrc = img.getAttribute("data-src");
        if (!originalSrc) return;
        img.setAttribute("src", originalSrc);
      });
    }
  };

  // src/core/styles.js
  function injectStyle(id, cssText) {
    const styleId = `mbe-style-${id}`;
    let styleEl = document.getElementById(styleId);
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = styleId;
      styleEl.type = "text/css";
      const target = document.head || document.documentElement;
      if (target) {
        target.appendChild(styleEl);
      } else {
        const observer = new MutationObserver(() => {
          const root = document.head || document.documentElement;
          if (root) {
            observer.disconnect();
            root.appendChild(styleEl);
          }
        });
        observer.observe(document, { childList: true, subtree: true });
      }
    }
    styleEl.textContent = cssText;
    return styleEl;
  }

  // src/modules/cart-layout.js
  var CART_CSS = `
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
  function readPrices() {
    const prices = /* @__PURE__ */ new Map();
    for (const script of document.querySelectorAll("script:not([src])")) {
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
        const price = items[prefix + "_price"];
        if (Number.isSafeInteger(price) && price >= 0) prices.set(String(id), price);
      }
    }
    return prices;
  }
  var CartLayoutModule = {
    id: "cart-layout",
    lifecycle: "document-end",
    matches({ route, location }) {
      return route === "melonbooks-cart" && /^\/(?:clipboard(?:\/|\.php$)|cart\/(?:index\.php)?$)/.test(location.pathname);
    },
    init() {
      const container = document.querySelector("#container");
      if (!container?.querySelector(".clip-items-list .clip-items-group")) return;
      container.classList.add("mbe-cart");
      injectStyle(this.id, CART_CSS);
      const prices = readPrices();
      for (const card of container.querySelectorAll(".clip-items-group > .clip-item-cover")) {
        const price = prices.get(card.dataset.npItemid);
        const controls = card.querySelector(".clip-item-control");
        const image = card.querySelector(".clip-item-cover-img");
        const meta = card.querySelector(":scope > .clip-item-meta");
        const nativePrice = meta?.querySelector(":scope > .item-price");
        if (nativePrice && controls) {
          nativePrice.classList.add("mbe-cart-price");
          controls.prepend(nativePrice);
        }
        if (image && meta && controls) {
          meta.after(controls);
          image.append(meta);
          controls.querySelector("input")?.setAttribute("aria-label", "\u500B\u6570");
        }
        if (price === void 0 || !controls || card.querySelector(".mbe-cart-price")) continue;
        const label = document.createElement("span");
        label.className = "mbe-cart-price";
        label.textContent = price.toLocaleString("ja-JP") + "\u5186";
        controls.prepend(label);
      }
    }
  };

  // src/modules/cart-duplicate-warning.js
  var BANNER_ID = "mb-duplicate-cart-warning-banner";
  var HIGHLIGHT_CLASS = "mb-duplicate-cart-warning-highlight";
  var BANNER_CSS = `
  #${BANNER_ID} {
      background: #c40000;
      color: #ffffff;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 16px;
      font-weight: 700;
      line-height: 1.45;
      padding: 14px 18px;
      border-bottom: 4px solid #7a0000;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
      position: sticky;
      top: 0;
      left: 0;
      right: 0;
      width: 100%;
      box-sizing: border-box;
      z-index: 999999;
  }

  #${BANNER_ID} .mb-duplicate-cart-warning-title {
      font-size: 18px;
      margin-bottom: 4px;
      text-transform: uppercase;
  }

  #${BANNER_ID} .mb-duplicate-cart-warning-summary {
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 0;
  }

  #${BANNER_ID} .mb-duplicate-cart-warning-summary div {
      display: block;
      margin: 2px 0;
  }

  .${HIGHLIGHT_CLASS} {
      position: relative !important;
      z-index: 50 !important;
      border-radius: 6px !important;
      box-shadow:
          0 0 0 4px #c40000,
          0 0 0 8px rgba(196, 0, 0, 0.25) !important;
  }

  .${HIGHLIGHT_CLASS}::after {
      content: "";
      position: absolute;
      inset: 0;
      border: 4px solid #c40000;
      border-radius: 6px;
      pointer-events: none;
      z-index: 999999;
      box-sizing: border-box;
  }
`;
  var CartDuplicateWarningModule = {
    id: "cart-duplicate-warning",
    name: "Cart Duplicate Warning",
    lifecycle: "dom-ready",
    matches(context) {
      return context.route === "melonbooks-cart" || context.location.pathname.includes("/clipboard");
    },
    init() {
      function getCartItems() {
        return Array.from(document.querySelectorAll(".clip-item-cover"));
      }
      function getItemQuantity(item) {
        const qtyInput = item.querySelector(".clip-item-control .select input");
        if (!qtyInput) return 1;
        const qty = Number.parseInt(qtyInput.value, 10);
        return Number.isFinite(qty) ? qty : 1;
      }
      function isAlreadyPurchased(item) {
        if (item.querySelector(".already-buy")) return true;
        return item.textContent.includes("\u3054\u8CFC\u5165\u6E08\u307F");
      }
      function findProblemItems() {
        return getCartItems().filter((item) => {
          return getItemQuantity(item) > 1 || isAlreadyPurchased(item);
        });
      }
      function removeExistingBanner() {
        const existingBanner = document.getElementById(BANNER_ID);
        if (existingBanner) existingBanner.remove();
      }
      function clearItemHighlights() {
        getCartItems().forEach((item) => {
          item.classList.remove(HIGHLIGHT_CLASS);
        });
      }
      function highlightProblemItems(problemItems) {
        clearItemHighlights();
        problemItems.forEach((item) => {
          item.classList.add(HIGHLIGHT_CLASS);
        });
      }
      function createBanner(problemItems) {
        const duplicateCount = problemItems.filter((item) => getItemQuantity(item) > 1).length;
        const alreadyPurchasedCount = problemItems.filter((item) => isAlreadyPurchased(item)).length;
        const banner = document.createElement("div");
        banner.id = BANNER_ID;
        banner.setAttribute("role", "alert");
        banner.innerHTML = `
          <div class="mb-duplicate-cart-warning-title">
              WARNING: Duplicate or already purchased cart items detected.
          </div>
          <div class="mb-duplicate-cart-warning-summary">
              <div>Items have a quantity greater than 1: ${duplicateCount}</div>
              <div>Item has already been purchased: ${alreadyPurchasedCount}</div>
          </div>
      `;
        return banner;
      }
      function insertBanner() {
        removeExistingBanner();
        const problemItems = findProblemItems();
        clearItemHighlights();
        if (problemItems.length === 0) return;
        injectStyle("cart-duplicate-warning", BANNER_CSS);
        highlightProblemItems(problemItems);
        const banner = createBanner(problemItems);
        document.body.insertBefore(banner, document.body.firstChild);
      }
      insertBanner();
      let debounceTimer = null;
      const observer = new MutationObserver(() => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(insertBanner, 150);
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["value", "class"]
      });
    }
  };

  // src/modules/heading-translator.js
  var HEADING_SELECTOR = ".section-find, .page-headline, .title-h2, h2.title";
  var SEASON_TRANSLATIONS = /* @__PURE__ */ new Map([
    ["\u6625", "Spring"],
    ["\u590F", "Summer"],
    ["\u79CB", "Autumn"],
    ["\u51AC", "Winter"]
  ]);
  var LITERARY_FLEA_MARKET_LOCATIONS = /* @__PURE__ */ new Map([
    ["\u6771\u4EAC", "Tokyo"],
    ["\u5927\u962A", "Osaka"],
    ["\u798F\u5CA1", "Fukuoka"],
    ["\u4EAC\u90FD", "Kyoto"]
  ]);
  var KANJI_DIGITS = /* @__PURE__ */ new Map([
    ["\u3007", 0],
    ["\u96F6", 0],
    ["\u4E00", 1],
    ["\u4E8C", 2],
    ["\u4E09", 3],
    ["\u56DB", 4],
    ["\u4E94", 5],
    ["\u516D", 6],
    ["\u4E03", 7],
    ["\u516B", 8],
    ["\u4E5D", 9]
  ]);
  var KANJI_UNITS = /* @__PURE__ */ new Map([
    ["\u5341", 10],
    ["\u767E", 100],
    ["\u5343", 1e3]
  ]);
  var EXACT_TRANSLATIONS = /* @__PURE__ */ new Map([
    /* Product page headings */
    ["\u4F5C\u54C1\u60C5\u5831", "Product Information"],
    ["\u4F5C\u54C1\u8A73\u7D30", "Product Details"],
    ["\u7279\u5178\u60C5\u5831", "Bonus Information"],
    ["\u30B5\u30FC\u30AF\u30EB(\u5148\u751F)\u304B\u3089\u306E\u30B3\u30E1\u30F3\u30C8/\u4F5C\u54C1\u8A73\u7D30", "Circle/Creator Comments and Product Details"],
    ["\u30B9\u30BF\u30C3\u30D5\u306E\u30AA\u30B9\u30B9\u30E1\u30DD\u30A4\u30F3\u30C8", "Staff Recommendation"],
    ["\u3053\u306E\u30EC\u30FC\u30D9\u30EB\u306E\u4ED6\u306E\u4F5C\u54C1", "Other Works from This Label"],
    ["\u3053\u306E\u30B5\u30FC\u30AF\u30EB\u306E\u307B\u304B\u306E\u4F5C\u54C1", "Other Works from This Circle"],
    ["\u95A2\u9023\u4F5C\u54C1", "Related Works"],
    ["\u3088\u304F\u4E00\u7DD2\u306B\u8CB7\u308F\u308C\u3066\u3044\u308B\u5546\u54C1", "Frequently Bought Together"],
    ["\u307B\u304B\u306E\u4EBA\u306F\u3053\u3093\u306A\u5546\u54C1\u3082\u30C1\u30A7\u30C3\u30AF\u3057\u3066\u3044\u307E\u3059", "Other Customers Also Checked"],
    ["\u6700\u8FD1\u30C1\u30A7\u30C3\u30AF\u3057\u305F\u5546\u54C1", "Recently Viewed Items"],
    ["\u5E97\u8217\u5728\u5EAB", "Store Inventory"],
    ["\u5E97\u8217\u5728\u5EAB\u72B6\u6CC1", "Store Inventory Status"],
    /* Front page .section-find headings */
    ["\u30A4\u30F3\u30D5\u30A9\u30E1\u30FC\u30B7\u30E7\u30F3", "Information"],
    ["\u30D5\u30A7\u30A2\u30FB\u30A4\u30D9\u30F3\u30C8\u60C5\u5831", "Fair & Event Information"],
    ["\u30D4\u30C3\u30AF\u30A2\u30C3\u30D7", "Featured"],
    ["\u7DCF\u5408\u4E88\u7D04\u30E9\u30F3\u30AD\u30F3\u30B0", "Overall Preorder Ranking"],
    ["\u7DCF\u5408\u8CA9\u58F2\u30E9\u30F3\u30AD\u30F3\u30B0", "Overall Sales Ranking"],
    ["\u540C\u4EBA\u95A2\u9023\u60C5\u5831", "Doujin Information"],
    ["\u300E\u4E00\u822C\u540C\u4EBA\u8A8C\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "General Doujinshi Ranking"],
    ["\u300E\u30AA\u30EA\u30B8\u30CA\u30EB\u540C\u4EBA\u8A8C\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "Original Doujinshi Ranking"],
    ["\u300E\u30B5\u30D6\u30AB\u30EB\u540C\u4EBA\u8A8C\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "Subculture Doujinshi Ranking"],
    ["\u300E\u6210\u5E74\u540C\u4EBA\u8A8C\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "Adult Doujinshi Ranking"],
    ["\u300E\u540C\u4EBA\u8A8C\u300F\u65B0\u7740\u4F5C\u54C1", "New Doujinshi Releases"],
    ["\u300E\u540C\u4EBA\u30BD\u30D5\u30C8\u300F\u65B0\u7740\u4F5C\u54C1", "New Doujin Software Releases"],
    ["\u300E\u540C\u4EBA\u30A2\u30A4\u30C6\u30E0\u300F\u65B0\u7740\u4F5C\u54C1", "New Doujin Item Releases"],
    ["\u30B3\u30DF\u30C3\u30AF\u95A2\u9023\u60C5\u5831", "Comic Information"],
    ["\u300E\u30B3\u30DF\u30C3\u30AF\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "Comic Ranking"],
    ["\u300E\u30CE\u30D9\u30EB\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "Novel Ranking"],
    ["\u300E\u96D1\u8A8C\u30E0\u30C3\u30AF\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "Magazine/Mook Ranking"],
    ["\u300E\u6210\u5E74\u30B3\u30DF\u30C3\u30AF\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "Adult Comic Ranking"],
    ["\u300E\u30B3\u30DF\u30C3\u30AF\u300F\u65B0\u7740", "New Comics"],
    ["\u300E\u30CE\u30D9\u30EB\u300F\u65B0\u7740", "New Novels"],
    ["\u300E\u96D1\u8A8C\u30E0\u30C3\u30AF\u300F\u65B0\u7740", "New Magazines/Mooks"],
    ["\u300E\u6210\u5E74\u30B3\u30DF\u30C3\u30AF\u300F\u65B0\u7740", "New Adult Comics"],
    ["\u300E\u30B2\u30FC\u30E0\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "Game Ranking"],
    ["\u300E\u30B2\u30FC\u30E0\u300F\u65B0\u7740\u4F5C\u54C1", "New Game Releases"],
    ["\u30B0\u30C3\u30BA\u95A2\u9023\u60C5\u5831", "Goods Information"],
    ["\u300E\u30B0\u30C3\u30BA\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "Goods Ranking"],
    ["\u300E\u30B0\u30C3\u30BA\u300F\u65B0\u7740\u4F5C\u54C1", "New Goods Releases"],
    ["\u300E\u97F3\u697D\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "Music Ranking"],
    ["\u300E\u97F3\u697D\u300F\u65B0\u7740\u4F5C\u54C1", "New Music Releases"],
    ["\u300E\u6620\u50CF\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "Video Ranking"],
    ["\u300E\u6620\u50CF\u300F\u65B0\u7740\u4F5C\u54C1", "New Video Releases"],
    ["\u3046\u308A\u307C\u3046\u95A2\u9023\u60C5\u5831", "Uribou Information"],
    ["\u300E\u3046\u308A\u307C\u3046\u3056\u3063\u304B\u5E97\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "Uribou Zakka Shop Ranking"],
    ["\u300E\u3046\u308A\u307C\u3046\u3056\u3063\u304B\u5E97\u300F\u65B0\u7740\u4F5C\u54C1", "New Uribou Zakka Shop Releases"],
    ["\u96FB\u5B50\u66F8\u7C4D\u95A2\u9023\u60C5\u5831", "E-book Information"],
    ["\u300E\u540C\u4EBA\u8A8C(\u96FB\u5B50)\u300F\u65B0\u7740\u4F5C\u54C1", "New Doujinshi E-book Releases"],
    ["\u300E\u6210\u5E74\u30B3\u30DF\u30C3\u30AF(\u96FB\u5B50)\u300F\u65B0\u7740\u4F5C\u54C1", "New Adult Comic E-book Releases"],
    ["\u300E\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u300F\u65B0\u7740\u4F5C\u54C1", "New Download Releases"],
    ["\u300E\u96FB\u5B50\u66F8\u7C4D\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "E-book Ranking"],
    ["\u300E\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u4F5C\u54C1\u300F\u30E9\u30F3\u30AD\u30F3\u30B0", "Download Works Ranking"],
    ["\u3042\u306A\u305F\u3078\u306E\u30AA\u30B9\u30B9\u30E1", "Recommendations for You"],
    ["\u304A\u77E5\u3089\u305B", "Notices"],
    ["\u3010\u30E9\u30F3\u30AD\u30F3\u30B0\u3011", "Ranking"],
    /* Front page .page-headline headings */
    ["\u6700\u65B0\u30E9\u30F3\u30AD\u30F3\u30B0\u60C5\u5831", "Latest Ranking Information"],
    ["\u4E88\u7D04\u958B\u59CB", "Preorders Open"],
    ["\u65B0\u5165\u8377", "New Arrivals"],
    ["\u4EBA\u6C17\u30AD\u30FC\u30EF\u30FC\u30C9", "Popular Keywords"],
    ["\u30B8\u30E3\u30F3\u30EB", "Genre"],
    ["\u30EC\u30FC\u30D9\u30EB\u3067\u63A2\u3059", "Search by Label"],
    ["\u30B5\u30FC\u30AF\u30EB\u3067\u63A2\u3059", "Search by Circle"],
    ["\u95A2\u9023\u30AD\u30FC\u30EF\u30FC\u30C9\u3067\u63A2\u3059", "Search by Related Keywords"],
    ["\u30B5\u30FC\u30AF\u30EB\u65B0\u7740\u6295\u7A3F\u753B\u50CF", "Latest Circle Posted Images"],
    ["\u30B5\u30FC\u30AF\u30EB\u65B0\u7740\u60C5\u5831", "Latest Circle News"],
    ["\u7279\u96C6\u60C5\u5831", "Feature Information"],
    /* Recurring event headings with stable names */
    ["\u305D\u3046\u3055\u304F\u30DE\u30FC\u30B1\u30C3\u30C8", "Creation Market"],
    ["\u307C\u3063\u3061\u30FB\u3056\u30FB\u304A\u3093\u308A\u30FC!", "Bocchi the Only!"],
    ["\u30AC\u30BF\u30B1\u30C3\u30C8in\u9AD8\u7530", "Gataket in Takada"],
    ["NIKKE \u30AF\u30EA\u30A8\u30A4\u30BF\u30FC\u30BA\u5927\u5FDC\u63F4\u796D", "NIKKE Creators Support Festival"],
    ["\u30A4\u30D9\u30F3\u30C8\u6A2A\u65AD\u30B9\u30BF\u30F3\u30D7\u30E9\u30EA\u30FC", "Cross-Event Stamp Rally"],
    ["\u30E1\u30ACMBFes TOKYO in\u6771\u4EAC\u6D41\u901A\u30BB\u30F3\u30BF\u30FC(TRC)", "Mega MBFes TOKYO in Tokyo Ryutsu Center (TRC)"],
    ["Prism Garden \u2015 \u5149\u306E\u5EAD\u306B\u54B2\u304F\u3001\u3072\u3068\u3072\u3089\u306E\u60F3\u3044", "Prism Garden - A Petal Blooming in the Garden of Light"]
  ]);
  function japaneseNumeralToNumber(value) {
    let total = 0;
    let current = 0;
    for (const char of String(value || "")) {
      if (KANJI_DIGITS.has(char)) {
        current = current * 10 + KANJI_DIGITS.get(char);
        continue;
      }
      const unit = KANJI_UNITS.get(char);
      if (!unit) return null;
      total += (current || 1) * unit;
      current = 0;
    }
    return total + current;
  }
  function translateSeason(season) {
    return SEASON_TRANSLATIONS.get(season) || season;
  }
  function appendSuffix(base, suffix) {
    const trimmed = String(suffix || "").trim();
    return trimmed ? `${base} ${trimmed}` : base;
  }
  var DYNAMIC_TRANSLATIONS = [
    { pattern: /^コミックマーケット\s*(\d+)$/u, replace: (_match, number) => `Comiket ${number}` },
    { pattern: /^コミティア\s*(\d+)$/u, replace: (_match, number) => `COMITIA ${number}` },
    { pattern: /^関西コミティア\s*(\d+)$/u, replace: (_match, number) => `Kansai COMITIA ${number}` },
    { pattern: /^こみっく(?:★)?トレジャー\s*(\d+)$/u, replace: (_match, number) => `Comic Treasure ${number}` },
    {
      pattern: /^博麗神社\s*例大祭\s*[（(]\s*第\s*(\d+)\s*回\s*[）)]$/u,
      replace: (_match, number) => `Reitaisai ${number}`
    },
    {
      pattern: /^第([〇零一二三四五六七八九十百千]+)回博麗神社例大祭$/u,
      replace: (_match, number) => `Reitaisai ${japaneseNumeralToNumber(number)}`
    },
    {
      pattern: /^博麗神社秋季例大祭\s*[（(]\s*第\s*(\d+)\s*回\s*[）)]$/u,
      replace: (_match, number) => `Autumn Reitaisai ${number}`
    },
    { pattern: /^#?にじそうさく\s*(\d+)$/u, replace: (_match, number) => `#Nijisousaku ${number}` },
    { pattern: /^せんアカ\s*(\d+)$/u, replace: (_match, number) => `Sensei no Archive ${number}` },
    { pattern: /^せんせーのアーカイブ\s*(\d+)$/u, replace: (_match, number) => `Sensei no Archive ${number}` },
    { pattern: /^僕らのラブライブ!\s*(\d+)$/u, replace: (_match, number) => `Bokura no Love Live! ${number}` },
    {
      pattern: /^歌姫庭園\s*(\d+)(.*)$/u,
      replace: (_match, number, suffix) => appendSuffix(`Utahime Teien ${number}`, suffix)
    },
    { pattern: /^ふたけっと\s*(\d+)$/u, replace: (_match, number) => `Futaket ${number}` },
    { pattern: /^けもケット\s*(\d+)$/u, replace: (_match, number) => `Kemoket ${number}` },
    { pattern: /^新春けもケット\s*(\d+)$/u, replace: (_match, number) => `New Year Kemoket ${number}` },
    { pattern: /^ショタフェス\s*(\d+)$/u, replace: (_match, number) => `ShotaFes ${number}` },
    {
      pattern: /^文学フリマ(東京|大阪|福岡|京都)\s*(\d+)$/u,
      replace: (_match, location, number) => `Bungaku Flea Market ${LITERARY_FLEA_MARKET_LOCATIONS.get(location)} ${number}`
    },
    { pattern: /^おでかけライブin札幌\s*(\d+)$/u, replace: (_match, number) => `Odekake Live in Sapporo ${number}` },
    { pattern: /^仙台コミケ\s*(\d+)$/u, replace: (_match, number) => `Sendai Comike ${number}` },
    { pattern: /^ぷにケット\s*(\d+)$/u, replace: (_match, number) => `Puniket ${number}` },
    /* Year, season, and date based recurring events */
    {
      pattern: /^スーパーヒロインタイム\s*(\d{4})\s*([春夏秋冬])$/u,
      replace: (_match, year, season) => `Super Heroine Time ${year} ${translateSeason(season)}`
    },
    {
      pattern: /^サンシャインクリエイション\s*(\d{4})\s*(Spring|Summer|Autumn|Winter)$/u,
      replace: (_match, year, season) => `Sunshine Creation ${year} ${season}`
    },
    {
      pattern: /^サンライズクリエイション京都\s*(\d{4})\s*([春夏秋冬])$/u,
      replace: (_match, year, season) => `Sunrise Creation Kyoto ${year} ${translateSeason(season)}`
    },
    {
      pattern: /^TRCオンリーライブ\s*(\d{4})(.*)$/u,
      replace: (_match, year, suffix) => appendSuffix(`TRC Only Live ${year}`, suffix)
    },
    {
      pattern: /^関西オンリーフェスタ\s*(\d{4})(.*)$/u,
      replace: (_match, year, suffix) => appendSuffix(`Kansai Only Festa ${year}`, suffix)
    },
    {
      pattern: /^コミックライブin名古屋\s*ウインタースペシャル\s*(\d{4})$/u,
      replace: (_match, year) => `Comic Live in Nagoya Winter Special ${year}`
    },
    {
      pattern: /^東方メロン\s*(\d{4})\s*([春夏秋冬])$/u,
      replace: (_match, year, season) => `Touhou Melon ${year} ${translateSeason(season)}`
    },
    /* Already-English recurring event names are normalized and passed through. */
    { pattern: /^TOKYO FES\s+(.+)$/u, replace: (_match, suffix) => `TOKYO FES ${suffix}` },
    { pattern: /^OSAKA FES\s+(.+)$/u, replace: (_match, suffix) => `OSAKA FES ${suffix}` },
    { pattern: /^VALENTINE ROSE FES\s+(\d{4})$/u, replace: (_match, year) => `VALENTINE ROSE FES ${year}` }
  ];
  var PREFIX_TRANSLATIONS = [
    { prefix: "\u30D2\u30ED\u30A4\u30F3MIX", replacement: "Heroine MIX" },
    { prefix: "\u93AE\u5B88\u5E9C\u30D5\u30EC\u30F3\u30C9\u30B7\u30C3\u30D7\u30FB\u30C7\u30A4", replacement: "Naval Base Friendship Day" },
    { prefix: "\u30AA\u30EA\u30B8\u30CA\u30EB\u540C\u4EBA\u30D5\u30A7\u30B9\u30C6\u30A3\u30D0\u30EB", replacement: "Original Doujin Festival", separator: " " }
  ];
  function normalizeText(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/[ \t\r\n]+/g, " ").trim();
  }
  function translateText(text) {
    const norm = normalizeText(text);
    if (!norm) return text;
    if (EXACT_TRANSLATIONS.has(norm)) {
      return EXACT_TRANSLATIONS.get(norm);
    }
    for (const rule of DYNAMIC_TRANSLATIONS) {
      const match = norm.match(rule.pattern);
      if (match) {
        return rule.replace(...match);
      }
    }
    for (const rule of PREFIX_TRANSLATIONS) {
      if (!norm.startsWith(rule.prefix)) continue;
      const suffix = norm.slice(rule.prefix.length);
      const separator = rule.separator && suffix && !/^\s/u.test(suffix) ? rule.separator : "";
      return `${rule.replacement}${separator}${suffix}`;
    }
    return text;
  }
  function getTextNodes(root) {
    const nodes = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node2) {
        const parent = node2.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tagName = parent.tagName.toLowerCase();
        if (tagName === "script" || tagName === "style" || tagName === "noscript") {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let node = walker.nextNode();
    while (node) {
      nodes.push(node);
      node = walker.nextNode();
    }
    return nodes;
  }
  function applyOriginalSpacing(originalText, replacementText) {
    const leadingSpace = String(originalText).match(/^\s*/)?.[0] || "";
    const trailingSpace = String(originalText).match(/\s*$/)?.[0] || "";
    return `${leadingSpace}${replacementText}${trailingSpace}`;
  }
  function replaceTextPreservingStructure(element, replacementText) {
    const textNodes = getTextNodes(element);
    const firstTextNode = textNodes.find((node) => normalizeText(node.nodeValue));
    if (!firstTextNode) {
      element.textContent = replacementText;
      return;
    }
    for (const node of textNodes) {
      if (node === firstTextNode) {
        node.nodeValue = applyOriginalSpacing(node.nodeValue, replacementText);
      } else if (normalizeText(node.nodeValue)) {
        node.nodeValue = "";
      }
    }
  }
  function translateElement(element) {
    if (!(element instanceof HTMLElement)) return;
    const japaneseText = normalizeText(element.textContent);
    if (!japaneseText) return;
    const englishText = translateText(japaneseText);
    if (!englishText || japaneseText === englishText) return;
    replaceTextPreservingStructure(element, englishText);
    element.dataset.melonbooksHeadingTranslatorOriginal = japaneseText;
  }
  function translateAll(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll(HEADING_SELECTOR).forEach((el) => translateElement(el));
  }
  var HeadingTranslatorModule = {
    id: "heading-translator",
    name: "Heading Translator",
    lifecycle: "document-start",
    matches(context) {
      return context.isMelonbooks;
    },
    init() {
      translateAll(document);
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
          translateAll(document);
        }, { once: true });
      }
      const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            if (node instanceof HTMLElement) {
              if (node.matches(HEADING_SELECTOR)) {
                translateElement(node);
              }
              translateAll(node);
            }
          }
          if (mutation.type === "characterData" && mutation.target && mutation.target.parentElement) {
            const heading = mutation.target.parentElement.closest(HEADING_SELECTOR);
            if (heading) {
              translateElement(heading);
            }
          }
        }
      });
      const startObserver = () => {
        const target = document.body || document.documentElement;
        if (target) {
          observer.observe(target, {
            childList: true,
            subtree: true,
            characterData: true
          });
        }
      };
      if (document.body || document.documentElement) {
        startObserver();
      } else {
        document.addEventListener("DOMContentLoaded", startObserver, { once: true });
      }
    }
  };

  // src/modules/product-info-layout.js
  var PRODUCT_LAYOUT_CSS = `
  .item-metas-wrap > .available_coupon-area {
    /* Match the purchase form's 16px horizontal padding. */
    margin: 16px 16px 0;
  }

  .item-page .item-metas-wrap .quantity-selector .quantity-selector__display .quantity-selector__select {
    box-sizing: border-box;
    width: 100%;
    padding-inline: 28px;
    text-align: center;
    text-align-last: center;
  }

  .item-page .item-metas-wrap .quantity-selector .quantity-selector__display .quantity-selector__icon--dropdown {
    right: 12px;
  }
`;
  var INSERTED_ID = "mb-userscript-table-wrapper-below-cart";
  var CONTAINER_ID = INSERTED_ID + "-container";
  var EBOOK_INSERTED_ID = "mb-userscript-ebook-table-wrapper-below-cart";
  var EBOOK_CONTAINER_ID = EBOOK_INSERTED_ID + "-container";
  var HASHTAG_TOGGLE_ID = "mb-userscript-hashtag-toggle";
  function findOriginalTableWrapper() {
    return Array.from(document.querySelectorAll(".item-detail .table-wrapper, .table-wrapper")).find(
      (el) => el.id !== INSERTED_ID && el.id !== EBOOK_INSERTED_ID && !el.closest("#" + CONTAINER_ID) && !el.closest("#" + EBOOK_CONTAINER_ID) && !el.closest("#rtoaster-template")
    );
  }
  function placeTableWrapper() {
    const itemCart = document.querySelector(".item-cart");
    if (!itemCart) return false;
    if (document.getElementById(CONTAINER_ID)) return true;
    const originalTableWrapper = findOriginalTableWrapper();
    if (!originalTableWrapper) return false;
    const itemMetasWrap = itemCart.closest(".item-metas-wrap");
    if (!itemMetasWrap) return false;
    const originalItemDetail = originalTableWrapper.closest(".item-detail");
    const container = document.createElement("div");
    container.className = "item-detail __light mt24";
    container.id = CONTAINER_ID;
    const heading = document.createElement("h3");
    heading.className = "page-headline mb12";
    heading.textContent = "\u4F5C\u54C1\u60C5\u5831";
    originalTableWrapper.id = INSERTED_ID;
    container.appendChild(heading);
    container.appendChild(originalTableWrapper);
    itemCart.insertAdjacentElement("afterend", container);
    if (originalItemDetail && originalItemDetail !== container) {
      originalItemDetail.style.display = "none";
    }
    document.querySelectorAll(".item-share.btn-share-group, .accordion-group, .author-name").forEach((el) => {
      el.style.display = "none";
    });
    return true;
  }
  function placeEbookTableWrapper() {
    const itemMetasWrap = document.querySelector(".item-metas-wrap");
    const productForm = itemMetasWrap ? itemMetasWrap.querySelector("#form_product") : null;
    const ebookCartButtons = itemMetasWrap ? itemMetasWrap.querySelector(".btn-cart") : null;
    if (!itemMetasWrap || !productForm || !ebookCartButtons) {
      return false;
    }
    if (document.getElementById(EBOOK_CONTAINER_ID)) {
      return true;
    }
    const isEbookLayout = document.querySelector(".item_detail_matrix_dl") || document.querySelector(".dl_notice") || itemMetasWrap.querySelector(".ebook-accordion") || itemMetasWrap.querySelector(".dl_cart_button") || Array.from(document.querySelectorAll(".item-notes")).some((el) => el.textContent.trim().includes("\u96FB\u5B50\u66F8\u7C4D"));
    if (!isEbookLayout) {
      return false;
    }
    const originalTableWrapper = findOriginalTableWrapper();
    if (!originalTableWrapper) {
      return false;
    }
    const originalItemDetail = originalTableWrapper.closest(".item-detail");
    const container = document.createElement("div");
    container.className = "item-detail __light mt24";
    container.id = EBOOK_CONTAINER_ID;
    const heading = document.createElement("h3");
    heading.className = "page-headline mb12";
    heading.textContent = "\u4F5C\u54C1\u60C5\u5831";
    originalTableWrapper.id = EBOOK_INSERTED_ID;
    container.appendChild(heading);
    container.appendChild(originalTableWrapper);
    productForm.insertAdjacentElement("afterend", container);
    if (originalItemDetail && originalItemDetail !== container) {
      originalItemDetail.style.display = "none";
    }
    document.querySelectorAll(".item-share.btn-share-group, .accordion-group, .author-name").forEach((el) => {
      el.style.display = "none";
    });
    return true;
  }
  function setupTagToggle() {
    const itemDetail2 = document.querySelector(".item-detail2");
    if (!itemDetail2) return false;
    if (document.getElementById(HASHTAG_TOGGLE_ID)) return true;
    itemDetail2.style.display = "none";
    const button = document.createElement("button");
    button.id = HASHTAG_TOGGLE_ID;
    button.type = "button";
    button.textContent = "Tags \u25BD";
    button.style.display = "block";
    button.style.width = "auto";
    button.style.minWidth = "120px";
    button.style.margin = "16px auto 8px";
    button.style.padding = "8px 16px";
    button.style.border = "1px solid #ccc";
    button.style.borderRadius = "4px";
    button.style.background = "#fff";
    button.style.cursor = "pointer";
    button.style.fontSize = "14px";
    button.style.textAlign = "center";
    button.addEventListener("click", () => {
      const isHidden = itemDetail2.style.display === "none";
      itemDetail2.style.display = isHidden ? "" : "none";
      button.textContent = isHidden ? "Tags \u25B3" : "Tags \u25BD";
    });
    itemDetail2.insertAdjacentElement("beforebegin", button);
    const coupon = itemDetail2.closest(".item-metas-wrap")?.querySelector(".item-cart .available_coupon-area");
    if (coupon) button.before(coupon);
    return true;
  }
  function placeProductInfoTable() {
    return placeTableWrapper() || placeEbookTableWrapper();
  }
  var ProductInfoLayoutModule = {
    id: "product-info-layout",
    name: "Product Info Layout",
    lifecycle: "document-start",
    matches(context) {
      return context.route === "melonbooks-product" || /^\/(?:detail\/|products\/detail\.php)/.test(context.location.pathname);
    },
    init() {
      injectStyle("product-info-layout", PRODUCT_LAYOUT_CSS);
      let tableReady = placeProductInfoTable();
      let tagToggleReady = setupTagToggle();
      if (tableReady && tagToggleReady) return;
      const observer = new MutationObserver(() => {
        if (!tableReady) tableReady = placeProductInfoTable();
        if (!tagToggleReady) tagToggleReady = setupTagToggle();
        if (tableReady && tagToggleReady) observer.disconnect();
      });
      observer.observe(document, {
        childList: true,
        subtree: true
      });
      setTimeout(() => observer.disconnect(), 1e4);
    }
  };

  // src/modules/search-columns.js
  var MAKER_KEY = "mbe-maker-thumbnail-layout";
  var KEY = "mbe-thumbnail-layout";
  var FIELDS = [
    ["size", "Thumbnail size", 80, 320, 160],
    ["margin", "Page margins", 0, 80, 8]
  ];
  var GAP = 5;
  var GRID = ".search-page .item-list > ul";
  var BUTTON = "mb-column-adjuster-button";
  var PANEL = "mb-column-adjuster-panel";
  function readSettings(key) {
    try {
      return typeof GM_getValue === "function" ? GM_getValue(key, {}) : JSON.parse(localStorage.getItem(key) || "{}");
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
  var SEARCH_FILTER_CSS = `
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
  var LISTING_LAYOUT = `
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
  var SIDEBAR_CSS = `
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
    const sidebar = document.querySelector(".utBReFvXjp-wrap .utBReFvXjp-column-navi");
    const breadcrumb = document.querySelector("#contents .breadcrumb");
    if (!sidebar || !breadcrumb || document.getElementById("mbe-sidebar-toggle")) return;
    sidebar.id || (sidebar.id = "mbe-sidebar");
    sidebar.setAttribute("popover", "auto");
    const toggle = document.createElement("button");
    toggle.id = "mbe-sidebar-toggle";
    toggle.type = "button";
    toggle.setAttribute("popovertarget", sidebar.id);
    toggle.innerHTML = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="1" y="2" width="14" height="12" rx="2"/><path d="M6 2v12"/></svg>Sidebar';
    breadcrumb.prepend(toggle);
    const close = document.createElement("button");
    close.id = "mbe-sidebar-close";
    close.type = "button";
    close.textContent = "\xD7 Close sidebar";
    close.setAttribute("popovertarget", sidebar.id);
    close.setAttribute("popovertargetaction", "hide");
    sidebar.prepend(close);
    blinkUntilClicked(toggle, "mbe-sidebar-seen");
  }
  function blinkUntilClicked(toggle, key) {
    try {
      const seen = typeof GM_getValue === "function" ? GM_getValue(key, false) : localStorage.getItem(key);
      if (seen) return;
    } catch {
    }
    toggle.classList.add("mbe-unseen", "mbe-glow-on");
    const timer = window.setInterval(() => {
      toggle.classList.toggle("mbe-glow-on");
    }, 700);
    toggle.addEventListener("click", () => {
      window.clearInterval(timer);
      toggle.classList.remove("mbe-unseen", "mbe-glow-on");
      try {
        if (typeof GM_setValue === "function") GM_setValue(key, true);
        else localStorage.setItem(key, "1");
      } catch {
      }
    }, { once: true });
  }
  var CSS2 = `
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
    const tracks = settings.columns ? `repeat(${settings.columns}, minmax(0, 1fr))` : `repeat(auto-fill, min(100%, ${settings.size}px))`;
    injectStyle("search-columns-values", `
    :root { --mbe-tracks: ${tracks}; --mbe-margin: ${settings.margin}px; }
  `);
  }
  function mount(settings, key) {
    const grid = document.querySelector(GRID);
    if (!grid || document.getElementById(BUTTON)) return;
    const button = document.createElement("button");
    button.type = "button";
    button.id = BUTTON;
    blinkUntilClicked(button, "mbe-thumbnails-seen");
    button.setAttribute("aria-controls", PANEL);
    button.title = "Thumbnail settings";
    button.setAttribute("aria-label", button.title);
    button.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <rect x="2" y="2" width="8" height="8" rx="2"/><rect x="14" y="2" width="8" height="8" rx="2"/>
    <rect x="2" y="14" width="8" height="8" rx="2"/><rect x="14" y="14" width="8" height="8" rx="2"/>
  </svg>`;
    const panel = document.createElement("section");
    panel.id = PANEL;
    panel.setAttribute("aria-label", "Thumbnail settings");
    panel.innerHTML = `
    <div><strong>Thumbnail settings</strong><button type="button" aria-label="Close">\xD7</button></div>
    <label>Items per row<input type="number" name="columns" min="1" step="1" required></label>
    ${FIELDS.map(([key2, label, min, max]) => `
      <label>${label}<output></output>
        <input type="range" name="${key2}" min="${min}" max="${max}" aria-label="${label}">
      </label>`).join("")}
    <div><span></span><button type="button">Reset</button></div>
  `;
    function toggle(open) {
      panel.hidden = !open;
      button.setAttribute("aria-expanded", String(open));
      if (open) panel.querySelector("input").focus();
    }
    toggle(false);
    button.onclick = () => toggle(panel.hidden);
    const [close, reset] = panel.querySelectorAll("button");
    close.onclick = () => {
      toggle(false);
      button.focus();
    };
    panel.onkeydown = (event) => {
      if (event.key === "Escape") close.click();
    };
    const picker = panel.querySelector("[name=columns]");
    const size = panel.querySelector("[name=size]");
    function count() {
      const width = grid.clientWidth;
      const columns = settings.columns ?? Math.max(1, Math.floor((width + GAP) / (settings.size + GAP)));
      if (picker.valueAsNumber !== columns) picker.value = columns;
      const pixels = settings.columns && width ? Math.max(0, Math.round((width + GAP) / columns - GAP)) : settings.size;
      size.value = pixels;
      size.previousElementSibling.value = pixels + " px";
      panel.querySelector("span").textContent = settings.columns ? "Fit to row" : "Automatic columns";
    }
    function render() {
      for (const input of panel.querySelectorAll("input[type=range]")) {
        input.value = settings[input.name];
        input.previousElementSibling.value = input.value + " px";
      }
      count();
    }
    function update(next, save) {
      settings = normalize(next);
      apply(settings);
      render();
      if (!save) return;
      try {
        if (typeof GM_setValue === "function") GM_setValue(key, settings);
        else localStorage.setItem(key, JSON.stringify(settings));
      } catch (error) {
        console.warn("Unable to save thumbnail settings", error);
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
    if (typeof GM_addValueChangeListener === "function") {
      GM_addValueChangeListener(key, (_, old, next, remote) => {
        if (remote) update(next, false);
      });
    } else {
      window.addEventListener("storage", (event) => {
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
    if (typeof ResizeObserver === "function") new ResizeObserver(count).observe(grid);
    render();
  }
  var SearchColumnsModule = {
    id: "search-columns",
    name: "Thumbnail settings",
    lifecycle: "document-start",
    matches({ route, location }) {
      return route === "melonbooks-search" || route === "melonbooks-circle" || route === "melonbooks-general" && location.pathname.startsWith("/maker/");
    },
    init({ route, location }) {
      const key = route === "melonbooks-general" && location.pathname.startsWith("/maker/") ? MAKER_KEY : KEY;
      if (route === "melonbooks-search") injectStyle("search-filter-spacing", SEARCH_FILTER_CSS);
      injectStyle("search-columns-dynamic", LISTING_LAYOUT);
      injectStyle("listing-sidebar", SIDEBAR_CSS);
      onDomReady(mountSidebar);
      injectStyle("search-columns-ui", CSS2);
      apply(normalize(readSettings(key)));
      onDomReady(() => mount(normalize(readSettings(key)), key));
    }
  };

  // src/modules/extended-search-results.js
  var MODULE_ID = "extended-search-results";
  var NATIVE_LIMIT = 100;
  var EXTENDED_LIMIT = 500;
  var PAGES_PER_GROUP = EXTENDED_LIMIT / NATIVE_LIMIT;
  var PAGE_SIZE_PARAM = "mb_page_size";
  var REQUEST_DELAY = 350;
  var QUERY_METADATA = /* @__PURE__ */ new Set(["o", "limit", "k_uid", "qid", "queryid"]);
  function searchUrl(base, page, limit = NATIVE_LIMIT, extended = false) {
    const url = new URL(base);
    url.searchParams.set("pageno", String(page));
    url.searchParams.set("disp_number", String(limit));
    url.searchParams.delete(PAGE_SIZE_PARAM);
    if (extended) url.searchParams.set(PAGE_SIZE_PARAM, String(EXTENDED_LIMIT));
    url.hash = "";
    return url.href;
  }
  function numeric(value) {
    if (value == null || String(value).trim() === "") return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  }
  function productId(item) {
    return item.querySelector("[data-np-itemid]")?.getAttribute("data-np-itemid");
  }
  function readPage(doc) {
    const results = doc.querySelector(".search-result") || doc.querySelector(".search-page");
    const root = results?.querySelector(".item-list");
    const list = root?.querySelector(":scope > ul");
    const items = Array.from(list?.children || []).filter((item) => item.tagName === "LI" && productId(item));
    const query = root?.getAttribute("data-np-querystring");
    const params = new URLSearchParams(query || "");
    const signature = query && JSON.stringify(
      [...params].filter(([key]) => !QUERY_METADATA.has(key)).map((pair) => JSON.stringify(pair)).sort()
    );
    const pager = results?.querySelector(".pagenavi");
    const currentLink = pager?.querySelector(".current");
    const count = results?.querySelector(".count-result, .search-meta .search-val")?.textContent || "";
    return {
      list,
      pager,
      items,
      signature,
      total: Number.parseInt(count.replace(/\D/g, ""), 10),
      visiblePage: numeric(currentLink?.getAttribute("title") || currentLink?.textContent),
      hiddenPage: numeric(doc.querySelector('#form1 input[name="pageno"]')?.value),
      offset: numeric(params.get("o")),
      limit: numeric(params.get("limit"))
    };
  }
  function pageMatches(info, page) {
    if (info.visiblePage === page || info.offset === (page - 1) * NATIVE_LIMIT) return true;
    return info.visiblePage === null && info.offset === null && info.hiddenPage === page;
  }
  function preservePageSize() {
    const form = document.querySelector("#form1");
    if (!form) return;
    const limit = form.querySelector('input[name="disp_number"]');
    if (limit) limit.value = String(NATIVE_LIMIT);
    const page = form.querySelector('input[name="pageno"]');
    if (page) page.value = "1";
    let marker = form.querySelector(`input[name="${PAGE_SIZE_PARAM}"]`);
    if (!marker) {
      marker = document.createElement("input");
      marker.type = "hidden";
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
        if (url.origin === current.origin && url.pathname === current.pathname && searchUrl(url, 1) !== searchUrl(current, 1)) {
          return [current, url];
        }
      } catch {
      }
    }
    return [current];
  }
  function waitForNextRequest() {
    return new Promise((resolve) => setTimeout(resolve, REQUEST_DELAY));
  }
  async function fetchProducts(base, page, signature, seen) {
    const response = await fetch(searchUrl(base, page), {
      credentials: "same-origin",
      cache: "no-store",
      signal: AbortSignal.timeout(2e4)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const finalUrl = new URL(response.url);
    if (finalUrl.origin !== base.origin || finalUrl.pathname !== base.pathname) {
      throw new Error("Unexpected redirect");
    }
    const doc = new DOMParser().parseFromString(await response.text(), "text/html");
    const info = readPage(doc);
    if (!info.items.length) throw new Error("No products returned");
    if (!pageMatches(info, page)) {
      throw new Error(`Wrong page (pagination=${info.visiblePage}, offset=${info.offset}, hidden=${info.hiddenPage})`);
    }
    if (signature && info.signature && info.signature !== signature) {
      throw new Error("Returned search filters differ");
    }
    if (info.limit !== null && info.limit !== NATIVE_LIMIT) {
      throw new Error(`Unexpected search limit: ${info.limit}`);
    }
    if (info.items.length > NATIVE_LIMIT) throw new Error(`Unexpected page size: ${info.items.length}`);
    const products = /* @__PURE__ */ new Map();
    for (const item of info.items) {
      const id = productId(item);
      if (!seen.has(id) && !products.has(id)) products.set(id, item);
    }
    if (!products.size) throw new Error("All returned products are duplicates");
    return products;
  }
  function updatePager(pager, base, start, total) {
    if (!pager) return;
    const group = Math.floor((start - 1) / PAGES_PER_GROUP) + 1;
    const last = Math.ceil(total / EXTENDED_LIMIT);
    pager.replaceChildren();
    function addLink(label, page, className = "") {
      const link = document.createElement("a");
      link.textContent = label;
      link.href = searchUrl(base, (page - 1) * PAGES_PER_GROUP + 1, NATIVE_LIMIT, true);
      link.className = className;
      if (className === "current") link.setAttribute("aria-current", "page");
      pager.append(link, " ");
    }
    if (group > 1) addLink("PREV", group - 1, "pagenavi-prev");
    let previous = 0;
    for (let page = 1; page <= last; page++) {
      if (page !== 1 && page !== last && Math.abs(page - group) > 2) continue;
      if (previous && page > previous + 1) pager.append("... ");
      addLink(String(page), page, page === group ? "current" : "");
      previous = page;
    }
    if (group < last) addLink("NEXT", group + 1, "pagenavi-next");
    pager.style.display = "";
  }
  function loadGroup(current, start, initial) {
    const { list, total, signature, pager } = initial;
    const end = Math.min(start + PAGES_PER_GROUP - 1, Math.ceil(total / NATIVE_LIMIT));
    const target = Math.min(EXTENDED_LIMIT, Math.max(0, total - (start - 1) * NATIVE_LIMIT));
    const seen = new Set(initial.items.map(productId));
    const bases = searchBases(current);
    let nextPage = start + 1;
    let loading = false;
    const status = document.createElement("div");
    status.style.cssText = "padding: 10px; margin: 8px 0; text-align: center; font-weight: bold;";
    status.setAttribute("role", "status");
    const message = document.createElement("span");
    const retry = document.createElement("button");
    retry.type = "button";
    const fallback = document.createElement("a");
    fallback.textContent = "Open native page";
    status.append(message, " ", retry, " ", fallback);
    function showError(page, error, canRetry) {
      message.textContent = `Loaded ${seen.size} / ${target} products. Page ${page} failed: ${error.message}.`;
      retry.hidden = !canRetry;
      retry.textContent = `Retry page ${page}`;
      fallback.href = searchUrl(bases[0], page);
      if (!status.isConnected) list.parentElement.before(status);
      Logger.moduleError(MODULE_ID, message.textContent, error);
    }
    if (!pageMatches(initial, start)) {
      showError(start, new Error("Wrong starting page"), false);
      return;
    }
    if (pager) pager.style.display = "none";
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
          if (!products) throw new Error(failures.join(" | "));
          const fragment = document.createDocumentFragment();
          for (const item of products.values()) {
            const clone = document.importNode(item, true);
            clone.querySelectorAll("script").forEach((script) => script.remove());
            fragment.appendChild(clone);
          }
          list.appendChild(fragment);
          for (const id of products.keys()) seen.add(id);
          try {
            window.lazySizes?.loader?.checkElems?.();
          } catch {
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
    retry.addEventListener("click", load);
    load();
  }
  function installFilters(anchor, lists) {
    if (!lists.length || document.querySelector(".mb-result-filters")) return;
    injectStyle("result-filters", `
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
    const controls = document.createElement("span");
    controls.className = "mb-result-filters";
    for (const [key, title] of [["mb-hide-sold-out", "Hide sold out"], ["mb-hide-ebooks", "Hide e-books"]]) {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.autocomplete = "off";
      const apply2 = () => lists.forEach((list) => list.classList.toggle(key, input.checked));
      try {
        input.checked = window.localStorage.getItem(key) === "true";
      } catch {
      }
      apply2();
      input.addEventListener("change", () => {
        apply2();
        try {
          window.localStorage.setItem(key, String(input.checked));
        } catch (error) {
          console.warn("Could not save Melonbooks filter", error);
        }
      });
      label.append(input, title);
      controls.append(label);
    }
    if (anchor) anchor.after(controls);
    else lists[0].before(controls);
  }
  function installPageSizeControl(location, current, active) {
    let select = document.querySelector("#select_limit");
    if (!select) {
      const count = document.querySelector(".search-page .search-meta .search-val");
      if (!count) return;
      const label = document.createElement("label");
      label.textContent = "Results per page ";
      select = document.createElement("select");
      select.add(new Option(String(NATIVE_LIMIT), String(NATIVE_LIMIT)));
      label.append(select);
      count.after(label);
    }
    const extendedValue = String(EXTENDED_LIMIT);
    if (!select.querySelector(`option[value="${extendedValue}"]`)) {
      select.add(new Option(extendedValue, extendedValue));
    }
    document.addEventListener("change", (event) => {
      if (event.target !== select) return;
      const limit = Number(select.value);
      if (limit !== EXTENDED_LIMIT && !active) return;
      event.stopImmediatePropagation();
      const extended = limit === EXTENDED_LIMIT;
      location.assign(searchUrl(current, 1, extended ? NATIVE_LIMIT : limit, extended));
    }, true);
    if (active) {
      select.value = extendedValue;
      select.removeAttribute("name");
    }
    return select.closest("label") || select;
  }
  function initSearchControls(location, current, active, start) {
    const anchor = installPageSizeControl(location, current, active);
    installFilters(anchor, document.querySelectorAll(".search-result .item-list, .search-page .item-list"));
    if (!active) return;
    const initial = readPage(document);
    preservePageSize();
    if (initial.list && initial.items.length && Number.isFinite(initial.total)) {
      loadGroup(current, start, initial);
    }
  }
  var ExtendedSearchResultsModule = {
    id: MODULE_ID,
    name: "Extended Search Results",
    lifecycle: "document-start",
    matches(context) {
      return context.route === "melonbooks-search" && context.location.pathname === "/search/search.php" || context.route === "melonbooks-circle" || context.route === "melonbooks-general" && context.location.pathname === "/maker/index.php";
    },
    init({ location }) {
      const current = new URL(location.href);
      if (current.pathname !== "/search/search.php") {
        onDomReady(() => installFilters(
          document.querySelector(".search-meta .search-val"),
          document.querySelectorAll(".search-page .item-list, .main-section .item-list")
        ));
        return;
      }
      const active = current.searchParams.get(PAGE_SIZE_PARAM) === String(EXTENDED_LIMIT);
      const limit = current.searchParams.get("disp_number");
      const requested = Math.max(1, Number.parseInt(current.searchParams.get("pageno"), 10) || 1);
      const start = Math.floor((requested - 1) / PAGES_PER_GROUP) * PAGES_PER_GROUP + 1;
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

  // src/modules/force-listing-images.js
  var LOAD_SAMPLE_IMAGES = false;
  var PRELOAD_CONCURRENCY = 6;
  var PLACEHOLDER_PATTERNS = [
    "now_printing.jpeg",
    "now_printing.jpg",
    "noimage"
  ];
  var LISTING_IMAGE_SELECTOR = LOAD_SAMPLE_IMAGES ? "img[data-src], img[data-srcset], source[data-srcset]" : ".item-thumbnail img[data-src], img.lazyload_product[data-src]";
  var ForceListingImagesModule = {
    id: "force-listing-images",
    name: "Force Load Listing Images",
    lifecycle: "document-start",
    matches(context) {
      return context.isMelonbooks && !context.location.pathname.startsWith("/detail/");
    },
    init(context) {
      const pendingPreloads = [];
      let activePreloads = 0;
      function decodeHtmlEntities(value) {
        const textarea = document.createElement("textarea");
        textarea.innerHTML = value;
        return textarea.value;
      }
      function toAbsoluteUrl(url) {
        if (!url) return "";
        const decoded = decodeHtmlEntities(url.trim());
        if (decoded.startsWith("//")) {
          return context.location.protocol + decoded;
        }
        try {
          return new URL(decoded, context.location.href).href;
        } catch {
          return decoded;
        }
      }
      function looksLikePlaceholder(url) {
        if (!url) return false;
        return PLACEHOLDER_PATTERNS.some((pattern) => url.includes(pattern));
      }
      function shouldProcessImage(img) {
        if (!(img instanceof HTMLImageElement)) return false;
        const realSrc = img.getAttribute("data-src") || img.dataset.src;
        if (!realSrc) return false;
        if (LOAD_SAMPLE_IMAGES) return true;
        return Boolean(
          img.closest(".item-thumbnail") || img.classList.contains("lazyload_product")
        );
      }
      function queuePreload(src) {
        if (!src || pendingPreloads.includes(src)) return;
        pendingPreloads.push(src);
        runPreloadQueue();
      }
      function runPreloadQueue() {
        while (activePreloads < PRELOAD_CONCURRENCY && pendingPreloads.length > 0) {
          const src = pendingPreloads.shift();
          activePreloads += 1;
          const image = new Image();
          image.decoding = "async";
          image.loading = "eager";
          image.onload = image.onerror = function() {
            activePreloads -= 1;
            runPreloadQueue();
          };
          image.src = src;
        }
      }
      function forceImage(img) {
        if (!shouldProcessImage(img)) return;
        const realSrc = toAbsoluteUrl(img.getAttribute("data-src") || img.dataset.src);
        if (!realSrc) return;
        img.loading = "eager";
        img.decoding = "async";
        img.fetchPriority = "high";
        img.classList.remove("lazyload", "lazyloading");
        img.classList.add("lazyloaded", "melon-force-loaded");
        img.setAttribute("data-melon-force-src", realSrc);
        const currentSrc = img.getAttribute("src") || "";
        if (!currentSrc || looksLikePlaceholder(currentSrc) || currentSrc !== realSrc) {
          img.src = realSrc;
        }
        queuePreload(realSrc);
      }
      function forceImages(root = document) {
        root.querySelectorAll?.(LISTING_IMAGE_SELECTOR).forEach((node) => {
          if (node instanceof HTMLImageElement) {
            forceImage(node);
          }
        });
      }
      observeElements(LISTING_IMAGE_SELECTOR, (node) => {
        if (node instanceof HTMLImageElement) {
          forceImage(node);
        }
      });
      setTimeout(forceImages, 250);
      setTimeout(forceImages, 1e3);
      setTimeout(forceImages, 2500);
    }
  };

  // src/modules/listing-hover.js
  var PROCESSED_ATTR = "data-mb-hover-meta-ready";
  var ENHANCED_CARD = `.item-list :is(li, li > [data-np-itemid])[${PROCESSED_ATTR}="1"]`;
  var RETRY_DELAYS_MS = [250, 1e3, 2500];
  var LISTING_HOVER_CSS = `
  ${ENHANCED_CARD} {
    display: flex !important;
    flex-direction: column !important;
    align-items: stretch !important;
    box-sizing: border-box !important;
  }

  ${ENHANCED_CARD}[data-np-itemid] {
    width: 100% !important;
    min-width: 0 !important;
  }

  ${ENHANCED_CARD} > .item-info {
    display: none !important;
  }

  ${ENHANCED_CARD} > .item-image {
    display: flex !important;
    position: relative !important;
    flex: 1 0 auto !important;
    align-items: flex-end !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    width: 100% !important;
    height: auto !important;
    min-height: 0 !important;
    margin-top: 0 !important;
    margin-bottom: 0 !important;
    padding-top: 0 !important;
    padding-bottom: 0 !important;
    line-height: 0 !important;
    overflow: visible !important;
  }

  ${ENHANCED_CARD} > .item-image > a:not(.pop_link) {
    display: flex !important;
    align-items: flex-end !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    width: 100% !important;
    height: 100% !important;
    min-height: 0 !important;
    margin-top: 0 !important;
    margin-bottom: 0 !important;
    padding-top: 0 !important;
    padding-bottom: 0 !important;
    line-height: 0 !important;
    overflow: visible !important;
  }

  ${ENHANCED_CARD} .item-thumbnail {
    display: flex !important;
    position: relative !important;
    align-items: flex-end !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    width: 100% !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    margin-top: auto !important;
    margin-bottom: 0 !important;
    padding-top: 0 !important;
    padding-bottom: 0 !important;
    line-height: 0 !important;
    overflow: visible !important;
  }

  ${ENHANCED_CARD} .item-thumbnail::before,
  ${ENHANCED_CARD} .item-thumbnail::after {
    display: none !important;
    content: none !important;
  }

  ${ENHANCED_CARD} .item-thumbnail img {
    display: block !important;
    box-sizing: border-box !important;
    width: auto !important;
    height: auto !important;
    max-width: 100% !important;
    max-height: 100% !important;
    margin-top: 0 !important;
    margin-bottom: 0 !important;
    padding-top: 0 !important;
    padding-bottom: 0 !important;
    object-fit: contain !important;
    vertical-align: top !important;
  }

  ${ENHANCED_CARD} .item-thumbnail > .mb-hover-monopoly-label {
    position: absolute !important;
    top: 0 !important;
    left: 0 !important;
    right: auto !important;
    bottom: auto !important;
    z-index: 15 !important;
    display: block !important;
    box-sizing: border-box !important;
    margin: 0 !important;
    line-height: normal !important;
    pointer-events: none !important;
  }

  ${ENHANCED_CARD} .item-thumbnail > .mb-hover-state-badges {
    position: absolute !important;
    top: 0 !important;
    right: 0 !important;
    z-index: 25 !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: flex-end !important;
    gap: 2px !important;
    box-sizing: border-box !important;
    max-width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    line-height: normal !important;
    pointer-events: none !important;
  }

  ${ENHANCED_CARD} .item-thumbnail > .mb-hover-state-badges > .mb-hover-special-state {
    display: block !important;
    position: static !important;
    box-sizing: border-box !important;
    width: auto !important;
    min-width: max-content !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 2px 5px !important;
    background-color: #F8C771 !important;
    color: #fff !important;
    font-size: 11px !important;
    font-weight: 700 !important;
    line-height: 1.15 !important;
    text-align: center !important;
    white-space: nowrap !important;
    overflow: visible !important;
  }

  ${ENHANCED_CARD} .item-thumbnail > .mb-hover-state-badges > .mb-hover-ranking-state {
    display: flex !important;
    position: static !important;
    box-sizing: border-box !important;
    width: auto !important;
    min-width: max-content !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 2px 5px !important;
    background-color: red !important;
    color: #fff !important;
    font-size: 11px !important;
    font-weight: 700 !important;
    line-height: 1.15 !important;
    text-align: center !important;
    white-space: nowrap !important;
    overflow: visible !important;
    align-items: center !important;
    justify-content: center !important;
  }

  ${ENHANCED_CARD} .item-thumbnail > .mb-hover-state-badges > .mb-hover-rank-badge {
    position: static !important;
    box-sizing: border-box !important;
    margin: 0 !important;
    line-height: normal !important;
  }

  ${ENHANCED_CARD} .item-thumbnail > .mb-hover-privilege-title {
    position: absolute !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    top: auto !important;
    z-index: 18 !important;
    display: block !important;
    box-sizing: border-box !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 4px 6px !important;
    text-align: center !important;
    line-height: 1.25 !important;
    pointer-events: none !important;
  }

  .mb-hover-meta-overlay.mb-hover-meta-overlay-has-top-info {
    padding-top: 30px;
  }

  .mb-hover-meta-overlay.mb-hover-meta-overlay-has-top-info.mb-hover-meta-overlay-has-author-pop {
    padding-top: 56px;
  }

  .mb-hover-meta-overlay > .mb-hover-top-info {
    position: absolute !important;
    left: 0 !important;
    right: 0 !important;
    top: 0 !important;
    bottom: auto !important;
    z-index: 1 !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: stretch !important;
    box-sizing: border-box !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    line-height: normal !important;
    overflow: hidden !important;
  }

  .mb-hover-meta-overlay > .mb-hover-top-info,
  .mb-hover-meta-overlay > .mb-hover-top-info * {
    margin-top: 0 !important;
    margin-bottom: 0 !important;
  }

  .mb-hover-meta-overlay > .mb-hover-top-info > .mb-hover-pop-link,
  .mb-hover-meta-overlay > .mb-hover-top-info > .mb-hover-author-pop {
    display: block !important;
    position: static !important;
    box-sizing: border-box !important;
    width: 100% !important;
    max-width: 100% !important;
    height: auto !important;
    max-height: none !important;
    padding: 0 6px !important;
    border: 0 !important;
    text-align: center !important;
    text-decoration: none !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    transform: none !important;
    transition: none !important;
    cursor: pointer !important;
  }

  .mb-hover-meta-overlay > .mb-hover-top-info > .mb-hover-pop-link:hover,
  .mb-hover-meta-overlay > .mb-hover-top-info > .mb-hover-pop-link:focus,
  .mb-hover-meta-overlay > .mb-hover-top-info > .mb-hover-author-pop:hover,
  .mb-hover-meta-overlay > .mb-hover-top-info > .mb-hover-author-pop:focus {
    text-decoration: none !important;
  }

  .mb-hover-meta-overlay > .mb-hover-top-info > .mb-hover-pop-link .item-ttl,
  .mb-hover-meta-overlay > .mb-hover-top-info > .mb-hover-pop-link .pop,
  .mb-hover-meta-overlay > .mb-hover-top-info > .mb-hover-author-pop .item-ttl,
  .mb-hover-meta-overlay > .mb-hover-top-info > .mb-hover-author-pop .pop {
    display: block !important;
    box-sizing: border-box !important;
    width: 100% !important;
    max-width: 100% !important;
    height: auto !important;
    max-height: none !important;
    padding: 0 !important;
    font-size: 13px !important;
    font-weight: 700 !important;
    line-height: 1.35 !important;
    text-align: center !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
  }

  .mb-hover-meta-wrap {
    position: relative !important;
  }

  .mb-hover-meta-overlay {
    position: absolute;
    inset: 0;
    z-index: 60;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    overflow: hidden;
    box-sizing: border-box;
    padding: 10px;
    background: rgba(0, 0, 0, 0.68);
    color: #fff;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.15s ease;
    line-height: normal;
  }

  .mb-hover-meta-wrap:hover > .mb-hover-meta-overlay {
    opacity: 1;
    pointer-events: auto;
  }

  .mb-hover-meta-overlay > :not(.mb-hover-top-info) a {
    color: #fff !important;
    text-decoration: none;
  }

  .mb-hover-meta-overlay > :not(.mb-hover-top-info) a:hover {
    text-decoration: underline;
  }

  .mb-hover-meta-overlay > .item-meta {
    display: flex !important;
    flex: 1 1 auto !important;
    flex-direction: column !important;
    align-items: stretch !important;
    justify-content: flex-start !important;
    box-sizing: border-box !important;
    width: 100% !important;
    min-height: 0 !important;
    height: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: hidden !important;
  }

  .mb-hover-meta-overlay > .item-meta > .mb-hover-product-title-wrap {
    display: block !important;
    flex: 1 0 57px !important;
    box-sizing: border-box !important;
    width: 100% !important;
    min-width: 0 !important;
    min-height: 57px !important;
    height: auto !important;
    max-height: none !important;
    margin: 0 0 8px !important;
    padding: 0 !important;
    overflow: hidden !important;
    white-space: normal !important;
  }

  .mb-hover-meta-overlay > .item-meta > .mb-hover-product-title-wrap > .mb-hover-product-title,
  .mb-hover-meta-overlay > .item-meta > .product_title,
  .mb-hover-meta-overlay > .item-meta > p.item-ttl.product_title {
    display: block !important;
    box-sizing: border-box !important;
    width: 100% !important;
    min-width: 0 !important;
    min-height: 57px !important;
    height: auto !important;
    max-height: none !important;
    margin: 0 !important;
    padding: 0 !important;
    color: #fff !important;
    font-size: 14px !important;
    font-weight: 700 !important;
    line-height: 19px !important;
    white-space: normal !important;
    word-break: break-word !important;
    overflow: visible !important;
    text-overflow: clip !important;
    -webkit-line-clamp: unset !important;
    line-clamp: unset !important;
    -webkit-box-orient: initial !important;
  }

  .mb-hover-meta-overlay > .item-meta > .mb-hover-product-title-wrap > .mb-hover-product-title a,
  .mb-hover-meta-overlay > .item-meta > .product_title a,
  .mb-hover-meta-overlay > .item-meta > p.item-ttl.product_title a {
    display: inline !important;
    width: auto !important;
    min-height: 0 !important;
    height: auto !important;
    max-height: none !important;
    line-height: inherit !important;
    white-space: normal !important;
    word-break: break-word !important;
    overflow: visible !important;
    text-overflow: clip !important;
    -webkit-line-clamp: unset !important;
    line-clamp: unset !important;
    -webkit-box-orient: initial !important;
  }

  .mb-hover-meta-overlay > .item-meta > .ancillary_info {
    display: block !important;
    flex: 0 0 auto !important;
    box-sizing: border-box !important;
    width: 100% !important;
    min-height: 0 !important;
    margin-top: 0 !important;
    margin-bottom: 6px !important;
    overflow: visible !important;
  }

  .mb-hover-meta-overlay .item-ttl:not(.pop),
  .mb-hover-meta-overlay .product_title,
  .mb-hover-meta-overlay p.item-ttl.product_title {
    margin: 0 0 8px;
    color: #fff !important;
    font-size: 14px;
    line-height: 19px;
    font-weight: 700;
  }

  .mb-hover-meta-overlay p,
  .mb-hover-meta-overlay div {
    margin-top: 0;
    margin-bottom: 6px;
  }

  .mb-hover-meta-overlay .item-state-special,
  .mb-hover-meta-overlay .item-state-ranking,
  .mb-hover-meta-overlay .label-monopoly,
  .mb-hover-meta-overlay .privilege_title,
  .mb-hover-meta-overlay .rank {
    display: none !important;
  }

  .mb-hover-meta-overlay .coupling_info {
    display: block !important;
    max-width: 100% !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    line-height: 1.35 !important;
  }

  .mb-hover-meta-overlay .coupling_info a {
    display: inline !important;
    white-space: nowrap !important;
  }

  ${ENHANCED_CARD} > .mb-hover-action-row {
    display: flex !important;
    flex: 0 0 auto !important;
    align-items: center;
    justify-content: space-between;
    clear: both !important;
    float: none !important;
    gap: 8px;
    box-sizing: border-box;
    width: 100%;
    margin: 4px 0 0;
    padding: 0 2px;
  }

  ${ENHANCED_CARD} > .mb-hover-action-row.mb-hover-action-row-no-price {
    justify-content: stretch !important;
  }

  ${ENHANCED_CARD} > .mb-hover-action-row .item-price {
    flex: 1 1 auto;
    min-width: 0;
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    line-height: 1.2;
    white-space: nowrap;
  }

  ${ENHANCED_CARD} > .mb-hover-action-row .item-price .mb-hover-discount-price {
    color: inherit;
  }

  ${ENHANCED_CARD} > .mb-hover-action-row .mb-hover-cart-buttons {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
  }

  ${ENHANCED_CARD} > .mb-hover-action-row.mb-hover-action-row-no-price .mb-hover-cart-buttons {
    flex: 1 1 100%;
    width: 100%;
    justify-content: stretch;
  }

  ${ENHANCED_CARD} > .mb-hover-action-row button.mb-hover-action-proxy {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    min-height: 26px;
    padding: 4px 8px;
    border: 0;
    border-radius: 0 !important;
    appearance: none;
    background: #FFBB41 !important;
    color: #fff !important;
    cursor: pointer;
    font-family: inherit;
    font-size: 12px;
    font-weight: 700;
    line-height: 1.2;
    text-decoration: none !important;
    white-space: nowrap;
  }

  ${ENHANCED_CARD} > .mb-hover-action-row.mb-hover-action-row-no-price button.mb-hover-action-proxy {
    flex: 1 1 100%;
    width: 100%;
  }

  ${ENHANCED_CARD} > .mb-hover-action-row button.mb-hover-action-proxy.reserve {
    background: #11C3CC !important;
  }

  ${ENHANCED_CARD} > .mb-hover-action-row button.mb-hover-action-proxy.mb-hover-resale-proxy {
    background: #d9534f !important;
  }

  ${ENHANCED_CARD} > .mb-hover-action-row button.mb-hover-action-proxy i {
    margin-right: 4px;
  }

  ${ENHANCED_CARD} > .item-meta {
    display: none !important;
  }
`;
  function removeOverlayOnlyElements(metaClone) {
    const firstP = metaClone.querySelector('p[style*="opacity: 0"]');
    if (firstP) firstP.remove();
    metaClone.querySelectorAll(
      "a.open_sample, .item-price, .search-item-detail-btn-list, .item-state-special, .item-state-ranking, .label-monopoly, .privilege_title, .pop_link, .search-item-author-author.pop, .rank"
    ).forEach((node) => {
      node.remove();
    });
  }
  function markOverlayTitle(metaClone) {
    const productTitle = metaClone.querySelector(".product_title");
    if (!productTitle) return;
    productTitle.classList.add("mb-hover-product-title");
    const titleWrap = productTitle.closest("a");
    if (titleWrap && titleWrap.parentElement === metaClone) {
      titleWrap.classList.add("mb-hover-product-title-wrap");
    }
  }
  function prepareOverlayMetaClone(metaClone) {
    removeOverlayOnlyElements(metaClone);
    markOverlayTitle(metaClone);
  }
  function hasVisibleText(node) {
    return Boolean(node && node.textContent.replace(/\s|\u00a0/g, "").length > 0);
  }
  function getDiscountPriceSpan(price) {
    if (!price) return null;
    const directSpans = Array.from(price.children).filter((child) => {
      return child instanceof HTMLElement && child.tagName.toLowerCase() === "span";
    });
    if (directSpans.length >= 2 && hasVisibleText(directSpans[1])) {
      return directSpans[1];
    }
    const fallbackSpan = price.querySelector("span:nth-of-type(2)");
    if (fallbackSpan && hasVisibleText(fallbackSpan)) {
      return fallbackSpan;
    }
    return null;
  }
  function prepareDisplayPrice(price) {
    if (!price) return;
    const discountSpan = getDiscountPriceSpan(price);
    if (!discountSpan) return;
    const computedColor = window.getComputedStyle(discountSpan).color;
    discountSpan.classList.add("mb-hover-discount-price");
    if (computedColor) {
      discountSpan.style.color = computedColor;
    }
    price.textContent = "";
    price.appendChild(discountSpan);
  }
  function removeItemInfo(item) {
    const itemInfo = item.querySelector(":scope > .item-info");
    if (itemInfo) {
      itemInfo.remove();
    }
  }
  function movePrivilegeTitle(item, thumbnail) {
    if (!thumbnail) return;
    const privilegeTitle = item.querySelector(":scope > .item-image .privilege_title");
    if (!privilegeTitle) return;
    privilegeTitle.classList.add("mb-hover-privilege-title");
    thumbnail.appendChild(privilegeTitle);
  }
  function movePopElementsToOverlay(item, overlay) {
    if (!overlay) return;
    const popLink = item.querySelector(":scope > .item-meta > .pop_link");
    const authorPop = item.querySelector(":scope > .item-meta > .search-item-author-author.pop") || item.querySelector(":scope > .item-meta .search-item-author-author.pop");
    if (!popLink && !authorPop) return;
    const topInfo = document.createElement("div");
    topInfo.className = "mb-hover-top-info";
    overlay.classList.add("mb-hover-meta-overlay-has-top-info");
    if (popLink) {
      popLink.classList.add("mb-hover-pop-link");
      topInfo.appendChild(popLink);
    }
    if (authorPop) {
      authorPop.classList.add("mb-hover-author-pop");
      overlay.classList.add("mb-hover-meta-overlay-has-author-pop");
      topInfo.appendChild(authorPop);
    }
    overlay.insertAdjacentElement("afterbegin", topInfo);
  }
  function moveMonopolyLabel(item, thumbnail) {
    if (!thumbnail) return;
    const monopolyLabel = item.querySelector(":scope > .item-image > a > span.label-monopoly") || item.querySelector(":scope > .item-image > a > .item-thumbnail > .label-monopoly") || item.querySelector(":scope > .item-image .label-monopoly");
    if (!monopolyLabel) return;
    monopolyLabel.classList.add("mb-hover-monopoly-label");
    thumbnail.insertAdjacentElement("afterbegin", monopolyLabel);
  }
  function getOrCreateStateBadgeContainer(thumbnail) {
    let container = thumbnail.querySelector(":scope > .mb-hover-state-badges");
    if (!container) {
      container = document.createElement("div");
      container.className = "mb-hover-state-badges";
      thumbnail.insertAdjacentElement("afterbegin", container);
    }
    return container;
  }
  function findRankElement(item) {
    return item.querySelector(":scope > .item-info > .rank") || item.querySelector(":scope > .item-info .rank") || item.querySelector(":scope > .item-image > .rank") || item.querySelector(":scope > .item-image .rank") || item.querySelector(":scope > .item-meta > .rank") || item.querySelector(":scope > .item-meta .rank");
  }
  function moveImageStateBadges(item, thumbnail) {
    if (!thumbnail) return;
    const badgeContainer = getOrCreateStateBadgeContainer(thumbnail);
    const rankingState = item.querySelector(":scope > .item-info > p.item-state.item-state-ranking");
    if (rankingState) {
      rankingState.classList.add("mb-hover-ranking-state");
      badgeContainer.appendChild(rankingState);
    }
    const specialState = item.querySelector(":scope > .item-info > p.item-state.item-state-special");
    if (specialState) {
      specialState.classList.add("mb-hover-special-state");
      badgeContainer.appendChild(specialState);
    }
    const rank = findRankElement(item);
    if (rank) {
      rank.classList.add("mb-hover-rank-badge");
      badgeContainer.appendChild(rank);
    }
    if (!badgeContainer.children.length) {
      badgeContainer.remove();
    }
  }
  function createListingActionProxy(originalAction) {
    const proxy = document.createElement("button");
    proxy.type = "button";
    proxy.className = "mb-hover-action-proxy";
    if (originalAction.classList.contains("reserve")) {
      proxy.classList.add("reserve");
    }
    if (originalAction.classList.contains("resale_request")) {
      proxy.classList.add("mb-hover-resale-proxy");
    }
    proxy.innerHTML = originalAction.innerHTML;
    proxy.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      originalAction.click();
    });
    return proxy;
  }
  function buildActionRow(meta) {
    const price = meta.querySelector(":scope > .item-price") || meta.querySelector(".item-price");
    const priceHasText = hasVisibleText(price);
    const actionButtons = Array.from(
      meta.querySelectorAll(
        ".search-item-detail-btn-list a.to_cart, .search-item-detail-btn-list a.to_request.resale_request"
      )
    );
    if (!priceHasText && actionButtons.length === 0) return null;
    const row = document.createElement("div");
    row.className = priceHasText ? "mb-hover-action-row" : "mb-hover-action-row mb-hover-action-row-no-price";
    if (priceHasText) {
      prepareDisplayPrice(price);
      row.appendChild(price);
    }
    if (actionButtons.length > 0) {
      const buttonWrap = document.createElement("div");
      buttonWrap.className = "mb-hover-cart-buttons";
      actionButtons.forEach((button) => {
        buttonWrap.appendChild(createListingActionProxy(button));
      });
      row.appendChild(buttonWrap);
    }
    return row;
  }
  function enhanceItem(item) {
    if (!(item instanceof HTMLElement)) return;
    const card = item.querySelector(":scope > [data-np-itemid]") || item;
    if (card.getAttribute(PROCESSED_ATTR) === "1") return;
    const itemImage = card.querySelector(":scope > .item-image");
    const thumbnail = itemImage?.querySelector(".item-thumbnail");
    const meta = card.querySelector(":scope > .item-meta");
    if (!itemImage || !thumbnail || !meta) return;
    itemImage.classList.add("mb-hover-meta-wrap");
    moveMonopolyLabel(card, thumbnail);
    moveImageStateBadges(card, thumbnail);
    removeItemInfo(card);
    movePrivilegeTitle(card, thumbnail);
    const overlay = document.createElement("div");
    overlay.className = "mb-hover-meta-overlay";
    movePopElementsToOverlay(card, overlay);
    const metaClone = meta.cloneNode(true);
    prepareOverlayMetaClone(metaClone);
    overlay.appendChild(metaClone);
    itemImage.appendChild(overlay);
    const actionRow = buildActionRow(meta);
    if (actionRow) {
      itemImage.insertAdjacentElement("afterend", actionRow);
    }
    card.setAttribute(PROCESSED_ATTR, "1");
  }
  function collectItemsFromNode(node, items) {
    if (!(node instanceof HTMLElement)) return;
    if (node.matches?.(".item-list li")) {
      items.add(node);
    }
    const closestItem = node.closest?.(".item-list li");
    if (closestItem) {
      items.add(closestItem);
    }
    node.querySelectorAll?.(".item-list li").forEach((item) => {
      items.add(item);
    });
  }
  var ListingHoverModule = {
    id: "listing-hover",
    name: "Listing Hover",
    lifecycle: "dom-ready",
    matches(context) {
      return context.isMelonbooks;
    },
    init() {
      injectStyle("listing-hover", LISTING_HOVER_CSS);
      const pendingItems = /* @__PURE__ */ new Set();
      let queueScheduled = false;
      function flushEnhanceQueue() {
        queueScheduled = false;
        const items = Array.from(pendingItems);
        pendingItems.clear();
        items.forEach(enhanceItem);
      }
      function queueEnhanceItem(item) {
        if (!(item instanceof HTMLElement)) return;
        pendingItems.add(item);
        if (queueScheduled) return;
        queueScheduled = true;
        requestAnimationFrame(flushEnhanceQueue);
      }
      function queueEnhanceFromNode(node) {
        if (!(node instanceof HTMLElement)) return;
        const items = /* @__PURE__ */ new Set();
        collectItemsFromNode(node, items);
        items.forEach(queueEnhanceItem);
      }
      function enhanceAll(root = document) {
        const items = /* @__PURE__ */ new Set();
        if (root instanceof Document) {
          root.querySelectorAll(".item-list li").forEach((item) => {
            items.add(item);
          });
        } else {
          collectItemsFromNode(root, items);
        }
        items.forEach(enhanceItem);
      }
      enhanceAll();
      const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          if (mutation.target instanceof HTMLElement) {
            queueEnhanceFromNode(mutation.target);
          }
          for (const node of mutation.addedNodes) {
            queueEnhanceFromNode(node);
          }
        }
      });
      observer.observe(document.body || document.documentElement, {
        childList: true,
        subtree: true
      });
      RETRY_DELAYS_MS.forEach((delay) => {
        setTimeout(() => {
          enhanceAll();
        }, delay);
      });
    }
  };

  // src/modules/orders-grid-infinite-scroll.js
  var ScriptConfig = {
    columnCount: 5,
    minColumnCount: 2,
    maxColumnCount: 12,
    columnCountStorageKey: "melonbooksOrdersColumnCount",
    productSpacingPx: 0,
    minProductSpacingPx: 0,
    maxProductSpacingPx: 100,
    productSpacingStorageKey: "melonbooksOrdersProductSpacingPx",
    fullWidthHorizontalPaddingPx: 12,
    productInfoRowSpacingPx: 1,
    productCardBackground: "transparent",
    productCardBorderColor: "rgba(128, 128, 128, 0.35)",
    defaultSearchSelectValue: "3",
    autoSubmitDefaultSearchPeriod: true,
    infiniteScrollEnabled: true,
    infiniteScrollRootMarginPx: 1200,
    hideOriginalPagination: false
  };
  var ORDERS_CSS = `
  :root {
    --mb-orders-column-count: ${ScriptConfig.columnCount};
    --mb-orders-product-spacing: ${ScriptConfig.productSpacingPx}px;
  }

  /* Remove fixed-width constraints */
  body #container.container_otherpage,
  body #container.container_otherpage > .utBReFvXjp-wrap,
  body #container.container_otherpage .utBReFvXjp-column-main,
  body #container.container_otherpage #contents,
  body #container.container_otherpage .my-page {
    width: 100% !important;
    min-width: 0 !important;
    max-width: none !important;
    box-sizing: border-box !important;
  }

  body #container.container_otherpage {
    padding-left: ${ScriptConfig.fullWidthHorizontalPaddingPx}px !important;
    padding-right: ${ScriptConfig.fullWidthHorizontalPaddingPx}px !important;
  }

  body #container.container_otherpage > .utBReFvXjp-wrap,
  body #container.container_otherpage .utBReFvXjp-column-main,
  body #container.container_otherpage #contents,
  body #container.container_otherpage .my-page {
    margin-left: 0 !important;
    margin-right: 0 !important;
    padding-left: 0 !important;
    padding-right: 0 !important;
  }

  body #container.container_otherpage .utBReFvXjp-column-main {
    float: none !important;
    flex: 1 1 100% !important;
  }

  body #container.container_otherpage .page-content-body,
  body #container.container_otherpage .page-content-body.history-detail {
    width: 100% !important;
    min-width: 0 !important;
    max-width: none !important;
    margin-left: 0 !important;
    margin-right: 0 !important;
    box-sizing: border-box !important;
  }

  /* Grid configuration controls */
  .mb-orders-grid-controls {
    display: flex !important;
    flex-direction: column !important;
    align-items: flex-end !important;
    gap: 6px !important;
    width: 100% !important;
    margin: 0 0 16px 0 !important;
    padding: 8px 0 !important;
    box-sizing: border-box !important;
    color: inherit !important;
    background: transparent !important;
  }

  .mb-orders-setting-row {
    display: flex !important;
    align-items: center !important;
    justify-content: flex-end !important;
    gap: 8px !important;
    margin: 0 !important;
    padding: 0 !important;
    color: inherit !important;
    background: transparent !important;
  }

  .mb-orders-setting-label {
    display: inline-block !important;
    min-width: 120px !important;
    color: inherit !important;
    font: inherit !important;
    font-size: 13px !important;
    line-height: 1.2 !important;
    text-align: right !important;
  }

  .mb-orders-setting-value {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    min-width: 58px !important;
    min-height: 36px !important;
    padding: 0 8px !important;
    box-sizing: border-box !important;
    border: 1px solid ${ScriptConfig.productCardBorderColor} !important;
    border-radius: 4px !important;
    color: inherit !important;
    font: inherit !important;
    font-size: 13px !important;
    line-height: 1.2 !important;
    font-weight: 700 !important;
    text-align: center !important;
    background: transparent !important;
  }

  .mb-orders-setting-button {
    appearance: none !important;
    -webkit-appearance: none !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 36px !important;
    min-width: 36px !important;
    height: 36px !important;
    margin: 0 !important;
    padding: 0 !important;
    box-sizing: border-box !important;
    border: 1px solid ${ScriptConfig.productCardBorderColor} !important;
    border-radius: 4px !important;
    background: transparent !important;
    color: inherit !important;
    font: inherit !important;
    font-size: 20px !important;
    font-weight: 700 !important;
    line-height: 1 !important;
    cursor: pointer !important;
    user-select: none !important;
  }

  .mb-orders-setting-button:hover:not(:disabled),
  .mb-orders-setting-button:focus-visible {
    outline: 2px solid currentColor !important;
    outline-offset: 2px !important;
  }

  .mb-orders-setting-button:active:not(:disabled) {
    transform: translateY(1px) !important;
  }

  .mb-orders-setting-button:disabled {
    cursor: not-allowed !important;
    opacity: 0.45 !important;
  }

  /* Container: one order's product list */
  div.history-detail__products {
    display: grid !important;
    grid-template-columns:
      repeat(
        var(--mb-orders-column-count, ${ScriptConfig.columnCount}),
        minmax(0, 1fr)
      ) !important;
    gap: var(
      --mb-orders-product-spacing,
      ${ScriptConfig.productSpacingPx}px
    ) !important;
    align-items: start !important;
    flex: 1 1 auto !important;
    width: 100% !important;
    min-width: 0 !important;
    max-width: none !important;
    box-sizing: border-box !important;
    overflow: visible !important;
    color: inherit !important;
    background: transparent !important;
  }

  /* Product card */
  div.history-detail__products > div.history-detail__product {
    display: flex !important;
    flex-direction: column !important;
    width: auto !important;
    min-width: 0 !important;
    max-width: none !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    margin: 0 !important;
    padding: 0 !important;
    box-sizing: border-box !important;
    border: 0 !important;
    outline: none !important;
    box-shadow: none !important;
    background: ${ScriptConfig.productCardBackground} !important;
    color: inherit !important;
    position: static !important;
    overflow: visible !important;
  }

  div.history-detail__products > div.history-detail__product * {
    color: inherit !important;
  }

  div.history-detail__products > div.history-detail__product a {
    color: inherit !important;
    text-decoration-color: currentColor !important;
  }

  div.history-detail__products
    > div.history-detail__product
    > div.history-detail__product-image {
    display: block !important;
    flex: 0 0 auto !important;
    width: 100% !important;
    min-width: 0 !important;
    max-width: none !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    margin: 0 0 8px 0 !important;
    padding: 0 !important;
    box-sizing: border-box !important;
    text-align: center !important;
    position: static !important;
    overflow: visible !important;
    background: transparent !important;
    color: inherit !important;
  }

  div.history-detail__products
    > div.history-detail__product
    > div.history-detail__product-image a {
    display: block !important;
    width: 100% !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    margin: 0 !important;
    padding: 0 !important;
    position: static !important;
    overflow: visible !important;
    background: transparent !important;
  }

  div.history-detail__products
    > div.history-detail__product
    > div.history-detail__product-image img {
    display: block !important;
    width: 100% !important;
    max-width: 100% !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    aspect-ratio: 1 / 1 !important;
    object-fit: contain !important;
    margin: 0 auto !important;
    padding: 0 !important;
    position: static !important;
    transform: none !important;
    background: transparent !important;
  }

  div.history-detail__products
    > div.history-detail__product
    > div.history-detail__product-info {
    display: block !important;
    flex: 0 0 auto !important;
    width: 100% !important;
    min-width: 0 !important;
    max-width: none !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    margin: 0 !important;
    padding: 0 !important;
    box-sizing: border-box !important;
    overflow-wrap: anywhere !important;
    word-break: break-word !important;
    position: static !important;
    transform: none !important;
    clear: both !important;
    background: transparent !important;
    color: inherit !important;
  }

  div.history-detail__product-info table {
    width: 100% !important;
    table-layout: fixed !important;
    margin: 0 !important;
    border-collapse: collapse !important;
    border-spacing: 0 !important;
    font-size: 12px !important;
    line-height: 1.15 !important;
    background: transparent !important;
    color: inherit !important;
  }

  div.history-detail__product-info tr,
  div.history-detail__product-info th,
  div.history-detail__product-info td {
    box-sizing: border-box !important;
    line-height: 1.15 !important;
    background: transparent !important;
    color: inherit !important;
    border-color: ${ScriptConfig.productCardBorderColor} !important;
  }

  div.history-detail__product-info th {
    width: 5.25em !important;
    min-width: 5.25em !important;
    padding:
      ${ScriptConfig.productInfoRowSpacingPx}px
      4px
      ${ScriptConfig.productInfoRowSpacingPx}px
      0 !important;
    vertical-align: top !important;
    white-space: nowrap !important;
  }

  div.history-detail__product-info td {
    padding:
      ${ScriptConfig.productInfoRowSpacingPx}px
      0 !important;
    vertical-align: top !important;
    min-width: 0 !important;
  }

  div.history-detail__product-info a {
    overflow-wrap: anywhere !important;
    word-break: break-word !important;
    line-height: 1.15 !important;
    color: inherit !important;
  }

  div.history-detail {
    align-items: flex-start !important;
  }

  .mb-orders-infinite-status {
    display: block !important;
    width: 100% !important;
    margin: 20px 0 !important;
    padding: 10px 12px !important;
    box-sizing: border-box !important;
    border: 1px solid ${ScriptConfig.productCardBorderColor} !important;
    border-radius: 4px !important;
    background: transparent !important;
    color: inherit !important;
    text-align: center !important;
    font-size: 13px !important;
    line-height: 1.4 !important;
  }

  .mb-orders-infinite-sentinel {
    display: block !important;
    width: 100% !important;
    height: 1px !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: hidden !important;
  }

  body.mb-orders-hide-pagination .pagenavi {
    display: none !important;
  }
`;
  function clampColumnCount(value) {
    const parsed = Number.parseInt(String(value), 10);
    if (!Number.isFinite(parsed)) return ScriptConfig.columnCount;
    return Math.min(ScriptConfig.maxColumnCount, Math.max(ScriptConfig.minColumnCount, parsed));
  }
  function clampProductSpacing(value) {
    const parsed = Number.parseInt(String(value), 10);
    if (!Number.isFinite(parsed)) return ScriptConfig.productSpacingPx;
    return Math.min(ScriptConfig.maxProductSpacingPx, Math.max(ScriptConfig.minProductSpacingPx, parsed));
  }
  function loadStoredColumnCount() {
    try {
      const stored = localStorage.getItem(ScriptConfig.columnCountStorageKey);
      return stored === null ? ScriptConfig.columnCount : clampColumnCount(stored);
    } catch {
      return ScriptConfig.columnCount;
    }
  }
  function loadStoredProductSpacing() {
    try {
      const stored = localStorage.getItem(ScriptConfig.productSpacingStorageKey);
      return stored === null ? ScriptConfig.productSpacingPx : clampProductSpacing(stored);
    } catch {
      return ScriptConfig.productSpacingPx;
    }
  }
  var OrdersGridInfiniteScrollModule = {
    id: "orders-grid-infinite-scroll",
    name: "Orders Grid & Infinite Scroll",
    lifecycle: "document-start",
    matches(context) {
      return context.route === "melonbooks-orders" || context.location.pathname.includes("history.php");
    },
    init(context) {
      injectStyle("orders-grid", ORDERS_CSS);
      let activeColumnCount = loadStoredColumnCount();
      let activeProductSpacingPx = loadStoredProductSpacing();
      function saveColumnCount(value) {
        try {
          localStorage.setItem(ScriptConfig.columnCountStorageKey, String(value));
        } catch (e) {
          console.warn("[Melonbooks Orders Grid] Could not save column count:", e);
        }
      }
      function saveProductSpacing(value) {
        try {
          localStorage.setItem(ScriptConfig.productSpacingStorageKey, String(value));
        } catch (e) {
          console.warn("[Melonbooks Orders Grid] Could not save product spacing:", e);
        }
      }
      function updateColumnCountControl() {
        const decreaseButton = document.getElementById("mb-orders-column-decrease");
        const increaseButton = document.getElementById("mb-orders-column-increase");
        const valueOutput = document.getElementById("mb-orders-column-value");
        if (valueOutput) {
          valueOutput.value = String(activeColumnCount);
          valueOutput.textContent = String(activeColumnCount);
          valueOutput.setAttribute("aria-label", `${activeColumnCount} products per row`);
        }
        if (decreaseButton) {
          decreaseButton.disabled = activeColumnCount <= ScriptConfig.minColumnCount;
          decreaseButton.title = `Decrease products per row. Minimum: ${ScriptConfig.minColumnCount}.`;
        }
        if (increaseButton) {
          increaseButton.disabled = activeColumnCount >= ScriptConfig.maxColumnCount;
          increaseButton.title = `Increase products per row. Maximum: ${ScriptConfig.maxColumnCount}.`;
        }
      }
      function updateProductSpacingControl() {
        const decreaseButton = document.getElementById("mb-orders-spacing-decrease");
        const increaseButton = document.getElementById("mb-orders-spacing-increase");
        const valueOutput = document.getElementById("mb-orders-spacing-value");
        if (valueOutput) {
          valueOutput.value = String(activeProductSpacingPx);
          valueOutput.textContent = `${activeProductSpacingPx} px`;
          valueOutput.setAttribute("aria-label", `${activeProductSpacingPx} pixels between products`);
        }
        if (decreaseButton) {
          decreaseButton.disabled = activeProductSpacingPx <= ScriptConfig.minProductSpacingPx;
          decreaseButton.title = `Decrease product spacing. Minimum: ${ScriptConfig.minProductSpacingPx}px.`;
        }
        if (increaseButton) {
          increaseButton.disabled = activeProductSpacingPx >= ScriptConfig.maxProductSpacingPx;
          increaseButton.title = `Increase product spacing. Maximum: ${ScriptConfig.maxProductSpacingPx}px.`;
        }
      }
      function applyColumnCount(value, persist = true) {
        activeColumnCount = clampColumnCount(value);
        if (document.documentElement) {
          document.documentElement.style.setProperty("--mb-orders-column-count", String(activeColumnCount));
        }
        if (persist) {
          saveColumnCount(activeColumnCount);
        }
        updateColumnCountControl();
      }
      function applyProductSpacing(value, persist = true) {
        activeProductSpacingPx = clampProductSpacing(value);
        if (document.documentElement) {
          document.documentElement.style.setProperty("--mb-orders-product-spacing", `${activeProductSpacingPx}px`);
        }
        if (persist) {
          saveProductSpacing(activeProductSpacingPx);
        }
        updateProductSpacingControl();
      }
      function createSettingButton({ id, text, ariaLabel, onClick }) {
        const button = document.createElement("button");
        button.type = "button";
        button.id = id;
        button.className = "mb-orders-setting-button";
        button.textContent = text;
        button.setAttribute("aria-label", ariaLabel);
        button.addEventListener("click", onClick);
        return button;
      }
      function createProductsPerRowControl() {
        const row = document.createElement("div");
        row.className = "mb-orders-setting-row";
        const label = document.createElement("span");
        label.className = "mb-orders-setting-label";
        label.textContent = "Products per row:";
        const decreaseButton = createSettingButton({
          id: "mb-orders-column-decrease",
          text: "\u2212",
          ariaLabel: "Decrease products per row",
          onClick: () => applyColumnCount(activeColumnCount - 1)
        });
        const valueOutput = document.createElement("output");
        valueOutput.id = "mb-orders-column-value";
        valueOutput.className = "mb-orders-setting-value";
        valueOutput.setAttribute("aria-live", "polite");
        const increaseButton = createSettingButton({
          id: "mb-orders-column-increase",
          text: "+",
          ariaLabel: "Increase products per row",
          onClick: () => applyColumnCount(activeColumnCount + 1)
        });
        row.append(label, decreaseButton, valueOutput, increaseButton);
        return row;
      }
      function createProductSpacingControl() {
        const row = document.createElement("div");
        row.className = "mb-orders-setting-row";
        const label = document.createElement("span");
        label.className = "mb-orders-setting-label";
        label.textContent = "Spacing:";
        const decreaseButton = createSettingButton({
          id: "mb-orders-spacing-decrease",
          text: "\u2212",
          ariaLabel: "Decrease product spacing",
          onClick: () => applyProductSpacing(activeProductSpacingPx - 1)
        });
        const valueOutput = document.createElement("output");
        valueOutput.id = "mb-orders-spacing-value";
        valueOutput.className = "mb-orders-setting-value";
        valueOutput.setAttribute("aria-live", "polite");
        const increaseButton = createSettingButton({
          id: "mb-orders-spacing-increase",
          text: "+",
          ariaLabel: "Increase product spacing",
          onClick: () => applyProductSpacing(activeProductSpacingPx + 1)
        });
        row.append(label, decreaseButton, valueOutput, increaseButton);
        return row;
      }
      function initGridControls() {
        const myPage = document.querySelector(".my-page");
        if (!myPage || document.querySelector(".mb-orders-grid-controls")) {
          applyColumnCount(activeColumnCount, false);
          applyProductSpacing(activeProductSpacingPx, false);
          return;
        }
        const controls = document.createElement("div");
        controls.className = "mb-orders-grid-controls";
        controls.setAttribute("aria-label", "Product grid settings");
        controls.append(createProductsPerRowControl(), createProductSpacingControl());
        const pageHeader = myPage.querySelector(":scope > .page-header");
        if (pageHeader) {
          pageHeader.insertAdjacentElement("afterend", controls);
        } else {
          myPage.prepend(controls);
        }
        applyColumnCount(activeColumnCount, false);
        applyProductSpacing(activeProductSpacingPx, false);
      }
      function getSearchForm(root = document) {
        return root.querySelector("form#form1");
      }
      function getSearchSelect(root = document) {
        return root.querySelector('form#form1 select[name="search_select"]');
      }
      function setDefaultSearchPeriod() {
        const form = getSearchForm();
        const select = getSearchSelect();
        if (!form || !select) return;
        const desiredValue = String(ScriptConfig.defaultSearchSelectValue);
        const originalValue = select.value;
        if (select.value !== desiredValue && select.querySelector(`option[value="${CSS.escape(desiredValue)}"]`)) {
          select.value = desiredValue;
          select.dispatchEvent(new Event("change", { bubbles: true }));
        }
        if (!ScriptConfig.autoSubmitDefaultSearchPeriod) return;
        const storageKey = `melonbooksOrdersDefaultPeriodApplied:${context.location.pathname}`;
        const hasAlreadyApplied = sessionStorage.getItem(storageKey) === desiredValue;
        const pageInput = form.querySelector('[name="pageno"]');
        const isFirstPage = !pageInput || !pageInput.value || pageInput.value === "1";
        if (hasAlreadyApplied || originalValue === desiredValue || !isFirstPage) {
          return;
        }
        sessionStorage.setItem(storageKey, desiredValue);
        if (pageInput) {
          pageInput.value = "1";
        }
        form.submit();
      }
      function getOrderListContainer(root = document) {
        const directContainers = Array.from(root.querySelectorAll(".my-page > div"));
        const directMatch = directContainers.find((el) => {
          return Array.from(el.children).some((child) => child.classList && child.classList.contains("history-detail"));
        });
        if (directMatch) return directMatch;
        const firstOrder = root.querySelector(".history-detail");
        return firstOrder ? firstOrder.parentElement : null;
      }
      function getPagination(root = document) {
        return root.querySelector(".pagenavi");
      }
      function extractPageNumber(value) {
        if (!value) return null;
        const patterns = [
          /movePage\s*\(\s*['"]?(\d+)['"]?\s*\)/i,
          /[?&]pageno=(\d+)/i,
          /(?:^|[^a-z])pageno=(\d+)/i,
          /^\s*(\d+)\s*$/
        ];
        for (const pattern of patterns) {
          const match = String(value).match(pattern);
          if (match) {
            const page = Number.parseInt(match[1], 10);
            if (Number.isFinite(page) && page > 0) return page;
          }
        }
        return null;
      }
      function getCurrentPageNumber(root = document) {
        const current = root.querySelector(".pagenavi .current");
        const fromTitle = extractPageNumber(current?.getAttribute("title"));
        if (fromTitle) return fromTitle;
        const fromText = extractPageNumber(current?.textContent);
        if (fromText) return fromText;
        const form = getSearchForm(root);
        const pageInput = form?.querySelector('[name="pageno"]');
        const fromInput = extractPageNumber(pageInput?.value);
        if (fromInput) return fromInput;
        return 1;
      }
      function getNextPageNumber(root = document) {
        const pagination = getPagination(root);
        if (!pagination) return null;
        const nextLink = pagination.querySelector(".pagenavi-next");
        if (nextLink) {
          return extractPageNumber(nextLink.getAttribute("onclick")) || extractPageNumber(nextLink.getAttribute("href")) || extractPageNumber(nextLink.getAttribute("title")) || extractPageNumber(nextLink.textContent);
        }
        const currentPage = getCurrentPageNumber(root);
        const numericLinks = Array.from(pagination.querySelectorAll("a")).map((link) => {
          return extractPageNumber(link.getAttribute("title")) || extractPageNumber(link.getAttribute("onclick")) || extractPageNumber(link.getAttribute("href")) || extractPageNumber(link.textContent);
        }).filter((page) => Number.isFinite(page) && page > currentPage).sort((a, b) => a - b);
        return numericLinks.length ? numericLinks[0] : null;
      }
      function getOrderKey(orderElement) {
        const rows = Array.from(orderElement.querySelectorAll(".history-detail__table tr"));
        for (const row of rows) {
          const th = row.querySelector("th");
          const td = row.querySelector("td");
          if (th && td && th.textContent.includes("\u6CE8\u6587\u756A\u53F7")) {
            return td.textContent.trim();
          }
        }
        return orderElement.textContent.replace(/\s+/g, " ").trim().slice(0, 200);
      }
      function buildLoadedOrderSet(orderListContainer) {
        const loaded = /* @__PURE__ */ new Set();
        orderListContainer.querySelectorAll(":scope > .history-detail").forEach((el) => {
          loaded.add(getOrderKey(el));
        });
        return loaded;
      }
      function buildPageRequest(pageNumber) {
        const form = getSearchForm();
        if (!form) return null;
        const method = (form.method || "post").toLowerCase();
        const action = new URL(form.getAttribute("action") || context.location.href, context.location.href);
        const formData = new FormData(form);
        formData.set("pageno", String(pageNumber));
        if (ScriptConfig.defaultSearchSelectValue) {
          formData.set("search_select", String(ScriptConfig.defaultSearchSelectValue));
        }
        formData.set("_mb_infinite_scroll", "1");
        if (method === "get") {
          const url = new URL(action.href);
          for (const [key, value] of formData.entries()) {
            url.searchParams.set(key, value);
          }
          return {
            url: url.href,
            options: {
              method: "GET",
              credentials: "same-origin"
            }
          };
        }
        return {
          url: action.href,
          options: {
            method: "POST",
            credentials: "same-origin",
            body: new URLSearchParams(formData),
            headers: {
              "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
              "X-Requested-With": "XMLHttpRequest"
            }
          }
        };
      }
      function refreshLazyImages(container) {
        const images = Array.from(container.querySelectorAll("img.lazyload[data-src]"));
        if (window.lazySizes?.loader?.unveil) {
          images.forEach((img) => window.lazySizes.loader.unveil(img));
          return;
        }
        images.forEach((img) => {
          const src = img.getAttribute("src");
          if (!src || src.includes("now_printing")) {
            img.setAttribute("src", img.getAttribute("data-src"));
          }
        });
      }
      function initInfiniteScroll() {
        if (!ScriptConfig.infiniteScrollEnabled) return;
        const orderListContainer = getOrderListContainer();
        const pagination = getPagination();
        if (!orderListContainer || !pagination) return;
        let nextPageNumber = getNextPageNumber(document);
        if (!nextPageNumber) return;
        const loadedOrders = buildLoadedOrderSet(orderListContainer);
        const loadedPages = /* @__PURE__ */ new Set([getCurrentPageNumber(document)]);
        let isLoading = false;
        let isFinished = false;
        const status = document.createElement("div");
        status.className = "mb-orders-infinite-status";
        status.hidden = true;
        const sentinel = document.createElement("div");
        sentinel.className = "mb-orders-infinite-sentinel";
        sentinel.setAttribute("aria-hidden", "true");
        pagination.parentElement.insertBefore(sentinel, pagination);
        pagination.parentElement.insertBefore(status, pagination);
        if (ScriptConfig.hideOriginalPagination) {
          document.body.classList.add("mb-orders-hide-pagination");
        }
        function setStatus(message, visible = true) {
          status.textContent = message;
          status.hidden = !visible;
        }
        async function loadNextPage() {
          if (isLoading || isFinished || !nextPageNumber || loadedPages.has(nextPageNumber)) {
            return;
          }
          isLoading = true;
          setStatus(`Loading page ${nextPageNumber}...`);
          try {
            const request = buildPageRequest(nextPageNumber);
            if (!request) throw new Error("Could not build the next-page request.");
            const response = await fetch(request.url, request.options);
            if (!response.ok) throw new Error(`Request failed with status ${response.status}.`);
            const html = await response.text();
            const nextDocument = new DOMParser().parseFromString(html, "text/html");
            const nextOrderList = getOrderListContainer(nextDocument);
            if (!nextOrderList) {
              isFinished = true;
              setStatus("No more order pages found.");
              return;
            }
            const incomingOrders = Array.from(nextOrderList.querySelectorAll(":scope > .history-detail"));
            let appendedCount = 0;
            for (const incomingOrder of incomingOrders) {
              const key = getOrderKey(incomingOrder);
              if (loadedOrders.has(key)) continue;
              loadedOrders.add(key);
              orderListContainer.appendChild(document.importNode(incomingOrder, true));
              appendedCount += 1;
            }
            loadedPages.add(nextPageNumber);
            if (appendedCount > 0) {
              refreshLazyImages(orderListContainer);
            }
            const parsedNextPageNumber = getNextPageNumber(nextDocument);
            if (parsedNextPageNumber && !loadedPages.has(parsedNextPageNumber)) {
              nextPageNumber = parsedNextPageNumber;
              setStatus("", false);
            } else {
              nextPageNumber = null;
              isFinished = true;
              setStatus("All order pages loaded.");
            }
          } catch (error) {
            console.error("[Melonbooks Orders Grid] Infinite scroll failed:", error);
            setStatus("Could not load the next order page. Use the page numbers below as fallback.");
          } finally {
            isLoading = false;
          }
        }
        if ("IntersectionObserver" in window) {
          const observer = new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting)) {
                loadNextPage();
              }
            },
            {
              root: null,
              rootMargin: `${ScriptConfig.infiniteScrollRootMarginPx}px 0px`,
              threshold: 0
            }
          );
          observer.observe(sentinel);
        } else {
          window.addEventListener("scroll", () => {
            if (isLoading || isFinished) return;
            const dist = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
            if (dist <= ScriptConfig.infiniteScrollRootMarginPx) {
              loadNextPage();
            }
          }, { passive: true });
        }
      }
      applyColumnCount(activeColumnCount, false);
      applyProductSpacing(activeProductSpacingPx, false);
      const onReady = () => {
        initGridControls();
        setDefaultSearchPeriod();
        initInfiniteScroll();
      };
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", onReady, { once: true });
      } else {
        onReady();
      }
    }
  };

  // src/modules/order-status-colors.js
  var STATUS_TONES = /* @__PURE__ */ new Map([
    ["\u3054\u4E88\u7D04", "reserved"],
    ["\u51FA\u8377\u6E96\u5099\u3092\u958B\u59CB\u3057\u307E\u3057\u305F", "preparing"],
    ["\u767A\u9001\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F", "shipped"],
    ["\u53D7\u53D6\u6E08\u307F", "received"]
  ]);
  var STATUS_CSS = `
  tr[data-mb-order-status-tone] > th,
  tr[data-mb-order-status-tone] > td.status {
    font-weight: 700 !important;
  }

  tr[data-mb-order-status-tone] > td.status * {
    color: inherit !important;
    font-weight: inherit !important;
  }

  tr[data-mb-order-status-tone="reserved"] > th,
  tr[data-mb-order-status-tone="reserved"] > td.status {
    background-color: #ff9800 !important;
    color: #000000 !important;
  }

  tr[data-mb-order-status-tone="preparing"] > th,
  tr[data-mb-order-status-tone="preparing"] > td.status {
    background-color: #ffeb3b !important;
    color: #000000 !important;
  }

  tr[data-mb-order-status-tone="shipped"] > th,
  tr[data-mb-order-status-tone="shipped"] > td.status {
    background-color: #2196f3 !important;
    color: #ffffff !important;
  }

  tr[data-mb-order-status-tone="received"] > th,
  tr[data-mb-order-status-tone="received"] > td.status {
    background-color: #4caf50 !important;
    color: #000000 !important;
  }

  tr[data-mb-order-status-tone="other"] > th,
  tr[data-mb-order-status-tone="other"] > td.status {
    background-color: #f44336 !important;
    color: #ffffff !important;
  }
`;
  function normalizeOrderStatusText(text) {
    return String(text ?? "").replace(/\s+/g, "").trim();
  }
  function getOrderStatusTone(text) {
    const status = normalizeOrderStatusText(text);
    if (!status) return null;
    return STATUS_TONES.get(status) || "other";
  }
  function processStatusRow(row) {
    if (!row?.matches?.("tr")) return;
    const heading = row.querySelector(":scope > th");
    const statusCell = row.querySelector(":scope > td.status");
    if (!heading || !statusCell) return;
    if (normalizeOrderStatusText(heading.textContent) !== "\u6CE8\u6587\u72B6\u6CC1") return;
    const tone = getOrderStatusTone(statusCell.textContent);
    if (!tone) {
      delete row.dataset.mbOrderStatusTone;
      return;
    }
    row.dataset.mbOrderStatusTone = tone;
  }
  function processStatuses(root = document) {
    if (root?.matches?.("tr")) {
      processStatusRow(root);
    }
    root?.querySelectorAll?.("tr").forEach(processStatusRow);
  }
  var OrderStatusColorsModule = {
    id: "order-status-colors",
    name: "Order Status Colors",
    lifecycle: "document-start",
    matches(context) {
      return context.route === "melonbooks-orders" || context.location.pathname.includes("history.php");
    },
    init() {
      injectStyle("order-status-colors", STATUS_CSS);
      processStatuses();
      const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          const targetRow = mutation.target?.parentElement?.closest?.("tr") || mutation.target?.closest?.("tr");
          if (targetRow) processStatusRow(targetRow);
          for (const node of mutation.addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) {
              processStatuses(node);
            }
          }
        }
      });
      observer.observe(document, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }
  };

  // src/modules/favorite-circle-toggle.js
  var TARGET_SELECTOR = "a.favorite_circle_short, a.favorite_circle";
  var BUSY_CLASS = "mb-circle-favorite-toggle-busy";
  var TOAST_ID = "mb-circle-favorite-toggle-toast";
  var REQUEST_TIMEOUT_MS = 15e3;
  var CIRCLE_TOGGLE_CSS = `
  .${BUSY_CLASS} {
    opacity: 0.55 !important;
    cursor: wait !important;
    pointer-events: none !important;
  }

  #${TOAST_ID} {
    position: fixed;
    right: 18px;
    bottom: 18px;
    z-index: 2147483647;
    max-width: 320px;
    padding: 10px 14px;
    border-radius: 8px;
    background: #222;
    color: #fff;
    font-size: 13px;
    line-height: 1.4;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
    opacity: 0;
    transform: translateY(8px);
    transition:
      opacity 160ms ease,
      transform 160ms ease;
    pointer-events: none;
  }

  #${TOAST_ID}.is-visible {
    opacity: 1;
    transform: translateY(0);
  }

  #${TOAST_ID}.is-error {
    background: #9f1d1d;
  }
`;
  var FavoriteCircleToggleModule = {
    id: "favorite-circle-toggle",
    name: "Favorite Circle Toggle",
    lifecycle: "document-start",
    matches(context) {
      return context.route === "melonbooks-product" || context.location.pathname.startsWith("/detail/");
    },
    init(context) {
      injectStyle("favorite-circle-toggle", CIRCLE_TOGGLE_CSS);
      const busyCircleIds = /* @__PURE__ */ new Set();
      let cachedTransactionId = "";
      function isProductDetailPage() {
        return context.location.pathname.startsWith("/detail/");
      }
      function isCircleFavorited(button) {
        if (button.classList.contains("favorite_circle_short")) {
          if (button.classList.contains("fav-button-short__icon--not-done")) {
            return false;
          }
          if (button.classList.contains("fav-button-short__icon--done") || button.classList.contains("favorited")) {
            return true;
          }
          return false;
        }
        if (button.classList.contains("favorite_circle")) {
          const iconBox = button.querySelector(".fav-button__icon");
          if (iconBox?.classList.contains("fav-button__icon--not-done")) {
            return false;
          }
          if (iconBox?.classList.contains("fav-button__icon--done") || button.classList.contains("__active") || button.classList.contains("favorited") || Boolean(button.querySelector(".favorited")) || button.textContent.includes("\u8FFD\u52A0\u6E08")) {
            return true;
          }
        }
        return false;
      }
      function getCircleId(button) {
        const directId = button.getAttribute("data-circleid");
        if (directId) return directId.trim();
        const nearbyCircleLink = button.closest("td, .item-favorite, .item-page, body")?.querySelector('a[href*="/circle/index.php?circle_id="]');
        if (!nearbyCircleLink) return "";
        try {
          const url = new URL(nearbyCircleLink.href, context.location.href);
          return url.searchParams.get("circle_id") || "";
        } catch {
          return "";
        }
      }
      function getTransactionId() {
        if (cachedTransactionId) return cachedTransactionId;
        const input = document.querySelector('input[name="transactionid"]');
        if (input?.value) {
          cachedTransactionId = input.value.trim();
          return cachedTransactionId;
        }
        const pageHtml = document.documentElement?.innerHTML || "";
        const scriptMatch = pageHtml.match(/\btransactionid\s*=\s*['"]([^'"]+)['"]/);
        if (scriptMatch) {
          cachedTransactionId = scriptMatch[1].trim();
          return cachedTransactionId;
        }
        const inputMatch = pageHtml.match(/name=['"]transactionid['"][^>]*value=['"]([^'"]+)['"]/i);
        cachedTransactionId = inputMatch ? inputMatch[1].trim() : "";
        return cachedTransactionId;
      }
      function getReturnedTransactionId(responseText) {
        if (!responseText) return "";
        const doc = new DOMParser().parseFromString(responseText, "text/html");
        return doc.querySelector('#form_circle_fav input[name="transactionid"]')?.getAttribute("value")?.trim() || "";
      }
      function getReturnedCircleFavoriteState(responseText, circleId) {
        if (!responseText) return null;
        const doc = new DOMParser().parseFromString(responseText, "text/html");
        const form = doc.querySelector("#form_circle_fav");
        const returnedCircleId = form?.querySelector('input[name="circle_id"]')?.getAttribute("value")?.trim();
        const nextAction = form?.querySelector('input[name="act"]')?.getAttribute("value")?.trim();
        if (returnedCircleId && returnedCircleId !== circleId) return null;
        if (nextAction === "remove_favorite") return true;
        if (nextAction === "add_favorite") return false;
        return null;
      }
      function escapeAttributeSelectorValue(value) {
        if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
          return CSS.escape(String(value));
        }
        return String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
      }
      function setShortCircleButtonState(button, isFavorited) {
        button.classList.toggle("favorited", isFavorited);
        button.classList.remove("favorite", "fa-regular");
        button.classList.add("fa-solid", "fa-heart", "fav-button-short__icon");
        button.classList.toggle("fav-button-short__icon--done", isFavorited);
        button.classList.toggle("fav-button-short__icon--not-done", !isFavorited);
        if (!button.hasAttribute("href")) {
          button.setAttribute("href", "#");
        }
        button.setAttribute("aria-hidden", "true");
        button.setAttribute("aria-pressed", String(isFavorited));
        button.removeAttribute("aria-busy");
        button.title = isFavorited ? "Remove circle from favorites" : "Add circle to favorites";
      }
      function setLargeCircleButtonState(button, isFavorited) {
        button.classList.toggle("__active", isFavorited);
        button.classList.remove("favorited", "on");
        const iconBox = button.querySelector(".fav-button__icon");
        if (iconBox) {
          iconBox.classList.toggle("fav-button__icon--done", isFavorited);
          iconBox.classList.toggle("fav-button__icon--not-done", !isFavorited);
        }
        const icon = button.querySelector("i");
        if (icon) {
          icon.classList.toggle("favorited", isFavorited);
          icon.classList.remove("fa-regular");
          icon.classList.add("fa-solid", "fa-heart");
        }
        const text = button.querySelector(".fav-button__text, span");
        if (text) {
          text.innerHTML = isFavorited ? '\u304A\u6C17\u306B\u5165\u308A<br role="none">\u30B5\u30FC\u30AF\u30EB\u306B\u8FFD\u52A0\u6E08' : '\u304A\u6C17\u306B\u5165\u308A<br role="none">\u30B5\u30FC\u30AF\u30EB\u306B\u8FFD\u52A0';
        }
        button.setAttribute("aria-pressed", String(isFavorited));
        button.title = isFavorited ? "Remove circle from favorites" : "Add circle to favorites";
      }
      function setCircleFavoriteState(circleId, isFavorited) {
        const escaped = escapeAttributeSelectorValue(circleId);
        const selector = `[data-circleid="${escaped}"]`;
        document.querySelectorAll(`a.favorite_circle_short${selector}`).forEach((button) => {
          setShortCircleButtonState(button, isFavorited);
        });
        document.querySelectorAll(`a.favorite_circle${selector}`).forEach((button) => {
          setLargeCircleButtonState(button, isFavorited);
        });
        markButtons();
      }
      function setButtonsBusy(circleId, isBusy) {
        const escaped = escapeAttributeSelectorValue(circleId);
        const selector = `a[data-circleid="${escaped}"]`;
        document.querySelectorAll(selector).forEach((button) => {
          button.classList.toggle(BUSY_CLASS, isBusy);
          if (isBusy) {
            button.setAttribute("aria-busy", "true");
          } else {
            button.removeAttribute("aria-busy");
          }
        });
      }
      function markButtons() {
        document.querySelectorAll(TARGET_SELECTOR).forEach((button) => {
          const isFavorited = isCircleFavorited(button);
          button.setAttribute("aria-pressed", String(isFavorited));
          button.title = isFavorited ? "Remove circle from favorites" : "Add circle to favorites";
        });
      }
      function looksLikeLoginPage(responseUrl, responseText) {
        const url = new URL(responseUrl || context.location.href, context.location.href);
        if (url.pathname.startsWith("/mypage/")) return true;
        return responseText.includes("\u30ED\u30B0\u30A4\u30F3") && (responseText.includes('name="login_email"') || responseText.includes('name="login_pass"') || responseText.includes("\u30D1\u30B9\u30EF\u30FC\u30C9"));
      }
      function redirectToLogin() {
        const returnUrl = `${context.location.origin}${context.location.pathname}${context.location.search}`;
        context.location.href = `/mypage/?ru=${encodeURIComponent(returnUrl)}`;
      }
      let toastTimer = null;
      function showToast(message, isError) {
        let toast = document.getElementById(TOAST_ID);
        if (!toast) {
          toast = document.createElement("div");
          toast.id = TOAST_ID;
          document.documentElement.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.toggle("is-error", Boolean(isError));
        toast.classList.add("is-visible");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toast.classList.remove("is-visible");
        }, 2200);
      }
      async function setCircleFavorite(circleId, shouldAdd) {
        if (busyCircleIds.has(circleId)) return;
        const transactionId = getTransactionId();
        if (!transactionId) {
          showToast("Could not find transaction ID.", true);
          return;
        }
        busyCircleIds.add(circleId);
        setButtonsBusy(circleId, true);
        try {
          const body = new URLSearchParams();
          body.set("transactionid", transactionId);
          body.set("act", shouldAdd ? "add_favorite" : "remove_favorite");
          body.set("circle_id", circleId);
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
          let response;
          let responseText;
          try {
            response = await fetch(`/circle/index.php?circle_id=${encodeURIComponent(circleId)}`, {
              method: "POST",
              credentials: "same-origin",
              headers: {
                "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
                Accept: "text/html,application/xhtml+xml"
              },
              body: body.toString(),
              signal: controller.signal,
              redirect: "follow"
            });
            responseText = await response.text();
          } finally {
            clearTimeout(timeoutId);
          }
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          if (looksLikeLoginPage(response.url, responseText)) {
            redirectToLogin();
            return;
          }
          const returnedTransactionId = getReturnedTransactionId(responseText);
          if (returnedTransactionId) {
            cachedTransactionId = returnedTransactionId;
          }
          const returnedState = getReturnedCircleFavoriteState(responseText, circleId);
          if (returnedState !== null && returnedState !== shouldAdd) {
            throw new Error(`Melonbooks returned an unexpected favorite state for circle ${circleId}.`);
          }
          setCircleFavoriteState(circleId, shouldAdd);
          showToast(
            shouldAdd ? "Circle added to favorites." : "Circle removed from favorites.",
            false
          );
        } finally {
          setButtonsBusy(circleId, false);
          busyCircleIds.delete(circleId);
        }
      }
      function handleClickCapture(event) {
        const target = event.target instanceof Element ? event.target : null;
        const button = target?.closest(TARGET_SELECTOR);
        if (!button || !isProductDetailPage()) return;
        const circleId = getCircleId(button);
        if (!circleId) return;
        const shouldAdd = !isCircleFavorited(button);
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        setCircleFavorite(circleId, shouldAdd).catch((error) => {
          console.error("[Melonbooks Circle Favorite Toggle]", error);
          showToast(
            shouldAdd ? "Could not add circle to favorites." : "Could not remove circle from favorites.",
            true
          );
        });
      }
      document.addEventListener("click", handleClickCapture, true);
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", markButtons, { once: true });
      } else {
        markButtons();
      }
    }
  };

  // src/modules/favorite-author-toggle.js
  var BUTTON_SELECTOR = "a.favorite_author.fav-button-short__icon";
  var FAVORITE_AUTHOR_PAGE_PATH = "/mypage/favorite_author.php";
  var MAX_SCAN_PAGES = 50;
  var PAGE_FETCH_BATCH_SIZE = 4;
  var REQUEST_TIMEOUT_MS2 = 15e3;
  var BUSY_ATTR = "data-mb-author-favorite-busy";
  var BUSY_CLASS2 = "mb-author-favorite-busy";
  var TOAST_ID2 = "mb-author-favorite-toast";
  var AUTHOR_TOGGLE_CSS = `
  .${BUSY_CLASS2} {
    opacity: 0.55 !important;
    cursor: wait !important;
    pointer-events: none !important;
  }

  #${TOAST_ID2} {
    position: fixed;
    right: 18px;
    bottom: 18px;
    z-index: 2147483647;
    max-width: 320px;
    padding: 10px 14px;
    border-radius: 8px;
    background: #222;
    color: #fff;
    font-size: 13px;
    line-height: 1.4;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
    opacity: 0;
    transform: translateY(8px);
    transition:
      opacity 160ms ease,
      transform 160ms ease;
    pointer-events: none;
  }

  #${TOAST_ID2}.is-visible {
    opacity: 1;
    transform: translateY(0);
  }

  #${TOAST_ID2}.is-error {
    background: #9f1d1d;
  }
`;
  var FavoriteAuthorToggleModule = {
    id: "favorite-author-toggle",
    name: "Favorite Author Toggle",
    lifecycle: "document-start",
    matches(context) {
      return context.route === "melonbooks-product" || context.location.pathname.startsWith("/detail/");
    },
    init(context) {
      injectStyle("favorite-author-toggle", AUTHOR_TOGGLE_CSS);
      const authorCache = /* @__PURE__ */ new Map();
      let toastTimer = null;
      function isProductDetailPage() {
        return context.location.pathname.startsWith("/detail/");
      }
      function isFavorited(button) {
        if (button.classList.contains("fav-button-short__icon--not-done")) {
          return false;
        }
        return button.classList.contains("favorited") || button.classList.contains("fav-button-short__icon--done");
      }
      function getAuthorName(button) {
        const directName = button.dataset.authorname || button.getAttribute("data-authorname") || button.getAttribute("data-authorName");
        if (directName?.trim()) return directName.trim();
        const infoCell = button.closest(".product_info, td, tr");
        const authorLink = infoCell?.querySelector('a[href*="text_type=author"]');
        return authorLink?.textContent?.trim() || "";
      }
      function getProductId() {
        const queryProductId = new URL(context.location.href).searchParams.get("product_id");
        if (queryProductId?.trim()) return queryProductId.trim();
        const input = document.querySelector('input[name="product_id"]');
        return input?.value?.trim() || "";
      }
      function getProductTransactionId() {
        const selectors = [
          '#form_product input[name="transactionid"]',
          'form[data-page="detail"] input[name="transactionid"]',
          'input[name="transactionid"]'
        ];
        for (const selector of selectors) {
          const value = document.querySelector(selector)?.value?.trim();
          if (value) return value;
        }
        const pageHtml = document.documentElement?.innerHTML || "";
        const match = pageHtml.match(/\btransactionid\s*=\s*['"]([^'"]+)['"]/);
        return match?.[1]?.trim() || "";
      }
      function normalizeName(value) {
        return String(value || "").replace(/\s+/g, " ").trim();
      }
      function getMatchingAuthorButtons(authorName) {
        const normalizedAuthorName = normalizeName(authorName);
        return Array.from(document.querySelectorAll(BUTTON_SELECTOR)).filter((button) => {
          return normalizeName(getAuthorName(button)) === normalizedAuthorName;
        });
      }
      function setBusy(button) {
        button.setAttribute(BUSY_ATTR, "1");
        button.classList.add(BUSY_CLASS2);
        button.setAttribute("aria-busy", "true");
      }
      function resetBusy(button) {
        button.removeAttribute(BUSY_ATTR);
        button.classList.remove(BUSY_CLASS2);
        button.removeAttribute("aria-busy");
      }
      function setAuthorButtonsBusy(authorName, isBusy) {
        getMatchingAuthorButtons(authorName).forEach((button) => {
          if (isBusy) setBusy(button);
          else resetBusy(button);
        });
      }
      function markAuthorAsFavorited(authorName) {
        getMatchingAuthorButtons(authorName).forEach((button) => {
          button.classList.remove("favorite", "fa-regular", "fav-button-short--done", "fav-button-short__icon--not-done");
          button.classList.add(
            "favorited",
            "fa-solid",
            "fa-heart",
            "favorite_author",
            "fav-button-short__icon",
            "fav-button-short__icon--done"
          );
          if (!button.hasAttribute("href")) button.setAttribute("href", "#");
          button.setAttribute("aria-hidden", "true");
          button.setAttribute("aria-pressed", "true");
          button.setAttribute("title", "\u304A\u6C17\u306B\u5165\u308A\u4F5C\u5BB6\u304B\u3089\u89E3\u9664");
          resetBusy(button);
        });
      }
      function markAuthorAsNotFavorited(authorName) {
        getMatchingAuthorButtons(authorName).forEach((button) => {
          button.classList.remove("favorite", "favorited", "fa-regular", "fav-button-short--done", "fav-button-short__icon--done");
          button.classList.add(
            "fa-solid",
            "fa-heart",
            "favorite_author",
            "fav-button-short__icon",
            "fav-button-short__icon--not-done"
          );
          if (!button.hasAttribute("href")) button.setAttribute("href", "#");
          button.setAttribute("aria-hidden", "true");
          button.setAttribute("aria-pressed", "false");
          button.setAttribute("title", "\u304A\u6C17\u306B\u5165\u308A\u4F5C\u5BB6\u306B\u8FFD\u52A0");
          resetBusy(button);
        });
      }
      function markButtons() {
        document.querySelectorAll(BUTTON_SELECTOR).forEach((button) => {
          const favorited = isFavorited(button);
          button.setAttribute("aria-pressed", String(favorited));
          button.setAttribute("title", favorited ? "\u304A\u6C17\u306B\u5165\u308A\u4F5C\u5BB6\u304B\u3089\u89E3\u9664" : "\u304A\u6C17\u306B\u5165\u308A\u4F5C\u5BB6\u306B\u8FFD\u52A0");
        });
      }
      function looksLikeLoginPage(responseText) {
        return responseText.includes("\u30ED\u30B0\u30A4\u30F3") && (responseText.includes('name="login_email"') || responseText.includes('name="login_pass"') || responseText.includes("\u30D1\u30B9\u30EF\u30FC\u30C9"));
      }
      function redirectToLogin() {
        const returnUrl = `${context.location.origin}${context.location.pathname}${context.location.search}`;
        context.location.href = `/mypage/?ru=${encodeURIComponent(returnUrl)}`;
      }
      async function fetchText(url, options) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS2);
        try {
          const response = await fetch(url, { ...options, signal: controller.signal });
          if (!response.ok) throw new Error(`HTTP ${response.status} while requesting ${url}`);
          return await response.text();
        } finally {
          clearTimeout(timeoutId);
        }
      }
      function showToast(message, isError = false, durationMs = 2200) {
        let toast = document.getElementById(TOAST_ID2);
        if (!toast) {
          toast = document.createElement("div");
          toast.id = TOAST_ID2;
          document.documentElement.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.toggle("is-error", Boolean(isError));
        toast.classList.add("is-visible");
        clearTimeout(toastTimer);
        if (durationMs > 0) {
          toastTimer = setTimeout(() => {
            toast.classList.remove("is-visible");
          }, durationMs);
        }
      }
      function isSuccessfulStatus(status) {
        return status === true || status === 1 || status === "1" || status === "true";
      }
      async function submitAddFavoriteAuthor(authorName) {
        const productId2 = getProductId();
        const transactionId = getProductTransactionId();
        if (!productId2) throw new Error("Could not find the product ID on the product page.");
        if (!transactionId) throw new Error("Could not find the product-page transaction ID.");
        const body = new URLSearchParams();
        body.set("favorite_author_name", authorName);
        body.set("product_id", productId2);
        body.set("mode", "regist_author_ajax");
        body.set("transactionid", transactionId);
        const url = new URL(context.location.pathname, context.location.origin);
        url.searchParams.set("product_id", productId2);
        const responseText = await fetchText(url.toString(), {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
            Accept: "application/json, text/javascript, */*; q=0.01",
            "X-Requested-With": "XMLHttpRequest"
          },
          body: body.toString()
        });
        if (looksLikeLoginPage(responseText)) {
          redirectToLogin();
          throw new Error("The add request was redirected to login.");
        }
        let responseData;
        try {
          responseData = JSON.parse(responseText.trim());
        } catch {
          throw new Error("Melonbooks returned an invalid response while adding the author.");
        }
        if (!isSuccessfulStatus(responseData?.status)) {
          const message = String(responseData?.message || "").trim();
          if (message.includes("\u30ED\u30B0\u30A4\u30F3")) {
            redirectToLogin();
          }
          throw new Error(message || "Melonbooks did not confirm the author favorite.");
        }
      }
      async function fetchFavoriteAuthorPage(pageNumber) {
        const url = new URL(FAVORITE_AUTHOR_PAGE_PATH, context.location.origin);
        if (pageNumber > 1) {
          url.searchParams.set("pageno", String(pageNumber));
        }
        const text = await fetchText(url.toString(), {
          method: "GET",
          credentials: "same-origin"
        });
        if (looksLikeLoginPage(text)) {
          redirectToLogin();
          throw new Error("The favorite-author page request was redirected to login.");
        }
        return new DOMParser().parseFromString(text, "text/html");
      }
      function parseFavoriteAuthorPage(doc, authorName) {
        const normalizedAuthorName = normalizeName(authorName);
        const transactionId = doc.querySelector('form#form1 input[name="transactionid"]')?.value || doc.querySelector('input[name="transactionid"]')?.value || "";
        const entries = doc.querySelectorAll(".circle-content");
        for (const entry of entries) {
          const nameLink = entry.querySelector(".page-single-arr-anchor a, h2 a");
          const entryAuthorName = normalizeName(nameLink?.textContent || "");
          if (entryAuthorName !== normalizedAuthorName) continue;
          const deleteLink = entry.querySelector('a[onclick*="delete_favorite_author"]');
          const onclick = deleteLink?.getAttribute("onclick") || "";
          const authorIdMatch = onclick.match(
            /setModeAndSubmit\(\s*['"]delete_favorite_author['"]\s*,\s*['"]author_id['"]\s*,\s*['"]([^'"]+)['"]\s*\)/
          );
          if (!authorIdMatch) return null;
          return {
            authorName: entryAuthorName,
            authorId: authorIdMatch[1],
            transactionId
          };
        }
        return null;
      }
      function getMaxPage(doc) {
        let maxPage = 1;
        doc.querySelectorAll(".pagenavi a").forEach((link) => {
          const values = [
            link.getAttribute("title"),
            link.getAttribute("href"),
            link.getAttribute("onclick"),
            link.textContent
          ];
          values.forEach((value) => {
            const matches = String(value || "").match(/\d+/g);
            if (!matches) return;
            matches.forEach((match) => {
              const num = Number(match);
              if (Number.isFinite(num) && num > maxPage) maxPage = num;
            });
          });
        });
        return maxPage;
      }
      async function findFavoriteAuthorData(authorName) {
        const normalizedAuthorName = normalizeName(authorName);
        if (authorCache.has(normalizedAuthorName)) {
          return authorCache.get(normalizedAuthorName);
        }
        const firstPageDoc = await fetchFavoriteAuthorPage(1);
        const firstPageMatch = parseFavoriteAuthorPage(firstPageDoc, authorName);
        if (firstPageMatch) {
          authorCache.set(normalizedAuthorName, firstPageMatch);
          return firstPageMatch;
        }
        const maxPage = Math.min(getMaxPage(firstPageDoc), MAX_SCAN_PAGES);
        for (let startPage = 2; startPage <= maxPage; startPage += PAGE_FETCH_BATCH_SIZE) {
          const pages = [];
          for (let page = startPage; page <= maxPage && page < startPage + PAGE_FETCH_BATCH_SIZE; page += 1) {
            pages.push(page);
          }
          const results = await Promise.all(
            pages.map(async (page) => {
              try {
                const doc = await fetchFavoriteAuthorPage(page);
                return parseFavoriteAuthorPage(doc, authorName);
              } catch (err) {
                console.warn(`[Melonbooks Favorite Author Remover] Failed to scan page ${page}:`, err);
                return null;
              }
            })
          );
          const match = results.find(Boolean);
          if (match) {
            authorCache.set(normalizedAuthorName, match);
            return match;
          }
        }
        return null;
      }
      async function submitDeleteFavoriteAuthor(favoriteData) {
        const body = new URLSearchParams();
        body.set("transactionid", favoriteData.transactionId);
        body.set("mode", "delete_favorite_author");
        body.set("author_id", favoriteData.authorId);
        body.set("orderby", "");
        body.set("disp_number", "");
        body.set("pageno", "1");
        const responseText = await fetchText(
          new URL(FAVORITE_AUTHOR_PAGE_PATH, context.location.origin).toString(),
          {
            method: "POST",
            credentials: "same-origin",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
            },
            body: body.toString()
          }
        );
        if (looksLikeLoginPage(responseText)) {
          redirectToLogin();
          throw new Error("The delete request was redirected to login.");
        }
      }
      async function setFavoriteAuthor(button, suppliedAuthorName, shouldAdd) {
        const authorName = suppliedAuthorName || getAuthorName(button);
        if (!authorName) {
          throw new Error("Could not read author name from button.");
        }
        setAuthorButtonsBusy(authorName, true);
        showToast(
          shouldAdd ? `Adding ${authorName} to favorites...` : `Removing ${authorName} from favorites...`,
          false,
          0
        );
        try {
          if (shouldAdd) {
            await submitAddFavoriteAuthor(authorName);
            markAuthorAsFavorited(authorName);
            authorCache.delete(normalizeName(authorName));
            showToast("Author added to favorites.", false);
            return;
          }
          const favoriteData = await findFavoriteAuthorData(authorName);
          if (!favoriteData?.authorId || !favoriteData.transactionId) {
            throw new Error(`Could not find author_id for "${authorName}" on favorite authors page.`);
          }
          await submitDeleteFavoriteAuthor(favoriteData);
          markAuthorAsNotFavorited(authorName);
          authorCache.delete(normalizeName(authorName));
          showToast("Author removed from favorites.", false);
        } finally {
          setAuthorButtonsBusy(authorName, false);
        }
      }
      function handleClick(event) {
        const target = event.target instanceof Element ? event.target : null;
        const button = target?.closest(BUTTON_SELECTOR);
        if (!button || !isProductDetailPage()) return;
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        if (button.getAttribute(BUSY_ATTR) === "1") return;
        const authorName = getAuthorName(button);
        const shouldAdd = !isFavorited(button);
        setFavoriteAuthor(button, authorName, shouldAdd).catch((error) => {
          console.error("[Melonbooks Favorite Author Remover]", error);
          if (authorName) {
            setAuthorButtonsBusy(authorName, false);
          } else {
            resetBusy(button);
          }
          showToast(
            shouldAdd ? "Could not add author to favorites." : "Could not remove author from favorites.",
            true
          );
        });
      }
      document.addEventListener("click", handleClick, true);
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", markButtons, { once: true });
      } else {
        markButtons();
      }
    }
  };

  // src/modules/wishlist-toggle.js
  var BUTTON_SELECTOR2 = ".fav-button--wishlist.add_wish";
  var TOAST_ID3 = "mb-wishlist-toggle-toast";
  var MAXIMUM_PAGES_TO_CHECK = 100;
  var WISHLIST_TOGGLE_CSS = `
  .mb-wishlist-toggle-busy {
    opacity: 0.55 !important;
    cursor: wait !important;
    pointer-events: none !important;
  }

  #${TOAST_ID3} {
    position: fixed;
    right: 18px;
    bottom: 18px;
    z-index: 2147483647;
    max-width: 360px;
    padding: 10px 14px;
    border-radius: 8px;
    background: #222;
    color: #fff;
    font-size: 13px;
    line-height: 1.4;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
    opacity: 0;
    transform: translateY(8px);
    transition:
      opacity 160ms ease,
      transform 160ms ease;
    pointer-events: none;
  }

  #${TOAST_ID3}.is-visible {
    opacity: 1;
    transform: translateY(0);
  }

  #${TOAST_ID3}.is-error {
    background: #9f1d1d;
  }
`;
  var WishlistToggleModule = {
    id: "wishlist-toggle",
    name: "Wishlist Toggle",
    lifecycle: "document-end",
    matches(context) {
      return context.route === "melonbooks-product" || context.location.pathname.startsWith("/detail/") || context.location.pathname.includes("detail.php");
    },
    init(context) {
      injectStyle("wishlist-toggle", WISHLIST_TOGGLE_CSS);
      const wishlistUrl = new URL("/mypage/favorite.php", context.location.origin);
      const busyButtons = /* @__PURE__ */ new WeakSet();
      const addWatchers = /* @__PURE__ */ new WeakMap();
      let toastTimer = null;
      function isActive(button) {
        return button.classList.contains("__active");
      }
      function renderButton(button, active) {
        const iconContainer = button.querySelector(".fav-button__icon");
        const icon = iconContainer?.querySelector("i");
        const text = button.querySelector(".fav-button__text");
        if (iconContainer) {
          iconContainer.classList.add("fav-button__icon--wishlist");
          iconContainer.classList.toggle("fav-button__icon--done", active);
          iconContainer.classList.toggle("fav-button__icon--not-done", !active);
        }
        if (icon) {
          icon.classList.remove("fa-regular", "far");
          icon.classList.add("fa-solid", "fa-bookmark");
          icon.classList.toggle("favorited", active);
        }
        button.setAttribute("aria-pressed", active ? "true" : "false");
        button.setAttribute("title", active ? "\u307B\u3057\u3044\u3082\u306E\u30EA\u30B9\u30C8\u304B\u3089\u524A\u9664" : "\u307B\u3057\u3044\u3082\u306E\u30EA\u30B9\u30C8\u306B\u8FFD\u52A0");
        if (text) {
          const firstLine = "\u307B\u3057\u3044\u3082\u306E";
          const secondLine = active ? "\u30EA\u30B9\u30C8\u304B\u3089\u524A\u9664" : "\u30EA\u30B9\u30C8\u306B\u8FFD\u52A0";
          const desiredText = firstLine + secondLine;
          const currentText = text.textContent?.replace(/\s+/g, "") || "";
          if (currentText !== desiredText) {
            const lineBreak = document.createElement("br");
            lineBreak.setAttribute("role", "none");
            text.replaceChildren(
              document.createTextNode(firstLine),
              lineBreak,
              document.createTextNode(secondLine)
            );
          }
        }
      }
      function showToast(message, isError = false) {
        let toast = document.getElementById(TOAST_ID3);
        if (!toast) {
          toast = document.createElement("div");
          toast.id = TOAST_ID3;
          toast.setAttribute("role", "status");
          toast.setAttribute("aria-live", "polite");
          document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.toggle("is-error", isError);
        toast.classList.remove("is-visible");
        requestAnimationFrame(() => {
          toast.classList.add("is-visible");
        });
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toast.classList.remove("is-visible");
        }, 3e3);
      }
      function getProductId() {
        const urlProductId = new URL(context.location.href).searchParams.get("product_id");
        if (urlProductId && /^\d+$/.test(urlProductId)) {
          return urlProductId;
        }
        const input = document.querySelector('#form_product input[name="product_id"], input[name="product_id"]');
        const inputProductId = input instanceof HTMLInputElement ? input.value : "";
        return /^\d+$/.test(inputProductId) ? inputProductId : null;
      }
      function formToUrlSearchParams(form) {
        const params = new URLSearchParams();
        const formData = new FormData(form);
        for (const [name, value] of formData.entries()) {
          if (typeof value === "string") {
            params.append(name, value);
          }
        }
        return params;
      }
      async function requestDocument(url, options = {}) {
        const response = await fetch(url, {
          credentials: "same-origin",
          cache: "no-store",
          redirect: "follow",
          ...options,
          headers: {
            Accept: "text/html,application/xhtml+xml",
            ...options.headers || {}
          }
        });
        const text = await response.text();
        if (!response.ok) {
          throw new Error(`The request returned HTTP ${response.status}.`);
        }
        const parsedDocument = new DOMParser().parseFromString(text, "text/html");
        return { document: parsedDocument, response };
      }
      function assertWishlistDocument(parsedDocument, response) {
        const responsePath = response.url ? new URL(response.url).pathname : "";
        const title = parsedDocument.title || "";
        const hasPasswordField = Boolean(parsedDocument.querySelector('input[type="password"]'));
        if (/ログイン|login/i.test(title) || hasPasswordField || responsePath.includes("/mypage/") && !responsePath.endsWith("/favorite.php")) {
          throw new Error("You must be logged in to Melonbooks.");
        }
        if (!parsedDocument.querySelector(".my-page.my-circle-page")) {
          throw new Error("Could not load the wishlist page.");
        }
      }
      function findProductForm(parsedDocument, productId2) {
        const forms = parsedDocument.querySelectorAll(".my-page.my-circle-page .item-list form");
        for (const form of forms) {
          const deleteControl = form.querySelector('a[title="\u30EA\u30B9\u30C8\u304B\u3089\u524A\u9664"], a[onclick*="delete_favorite"]');
          if (!deleteControl) continue;
          const hasProduct = Array.from(form.querySelectorAll('input[name="product_id"]')).some(
            (input) => input.value === productId2
          );
          if (hasProduct) return form;
        }
        return null;
      }
      function getWishlistProductIds(parsedDocument) {
        const productIds = /* @__PURE__ */ new Set();
        const forms = parsedDocument.querySelectorAll(".my-page.my-circle-page .item-list form");
        for (const form of forms) {
          const deleteControl = form.querySelector('a[title="\u30EA\u30B9\u30C8\u304B\u3089\u524A\u9664"], a[onclick*="delete_favorite"]');
          if (!deleteControl) continue;
          const inputs = form.querySelectorAll('input[name="product_id"]');
          for (const input of inputs) {
            if (/^\d+$/.test(input.value)) {
              productIds.add(input.value);
            }
          }
        }
        return Array.from(productIds);
      }
      async function requestWishlistPage(previousDocument, pageNumber) {
        const navigationForm = previousDocument?.querySelector("form#form1");
        if (!(navigationForm instanceof HTMLFormElement)) {
          throw new Error("Could not read the wishlist pagination form.");
        }
        const body = formToUrlSearchParams(navigationForm);
        body.set("mode", "");
        body.set("group", "");
        body.set("pageno", String(pageNumber));
        return requestDocument(wishlistUrl, {
          method: "POST",
          body
        });
      }
      async function findWishlistEntry(productId2) {
        const seenPageSignatures = /* @__PURE__ */ new Set();
        let navigationDocument = null;
        for (let pageNumber = 1; pageNumber <= MAXIMUM_PAGES_TO_CHECK; pageNumber += 1) {
          const page = pageNumber === 1 ? await requestDocument(wishlistUrl) : await requestWishlistPage(navigationDocument, pageNumber);
          assertWishlistDocument(page.document, page.response);
          const form = findProductForm(page.document, productId2);
          if (form) {
            return { form, pageNumber };
          }
          const productIds = getWishlistProductIds(page.document);
          if (productIds.length === 0) break;
          const signature = productIds.join(",");
          if (seenPageSignatures.has(signature)) break;
          seenPageSignatures.add(signature);
          navigationDocument = page.document;
        }
        throw new Error("The product was not found in the wishlist.");
      }
      async function submitDelete(entry, productId2) {
        const body = formToUrlSearchParams(entry.form);
        body.set("mode", "delete_favorite");
        body.set("product_id", productId2);
        if (!body.has("quantity")) body.set("quantity", "1");
        if (!body.has("pageno")) body.set("pageno", String(entry.pageNumber));
        const result = await requestDocument(wishlistUrl, {
          method: "POST",
          body
        });
        assertWishlistDocument(result.document, result.response);
        if (findProductForm(result.document, productId2)) {
          throw new Error("Melonbooks returned the item without removing it.");
        }
      }
      async function removeFromWishlist(button) {
        const productId2 = getProductId();
        if (!productId2) {
          showToast("Could not determine the product ID.", true);
          return;
        }
        busyButtons.add(button);
        button.classList.add("mb-wishlist-toggle-busy");
        button.setAttribute("aria-busy", "true");
        try {
          const wishlistEntry = await findWishlistEntry(productId2);
          await submitDelete(wishlistEntry, productId2);
          button.classList.remove("__active");
          renderButton(button, false);
          showToast("Removed from the wishlist.");
        } catch (error) {
          console.error("[Melonbooks - Wishlist Toggle]", error);
          const message = error instanceof Error ? error.message : String(error);
          showToast(`Could not remove the item from the wishlist. ${message}`, true);
        } finally {
          busyButtons.delete(button);
          button.classList.remove("mb-wishlist-toggle-busy");
          button.removeAttribute("aria-busy");
        }
      }
      function watchForNativeAddition(button) {
        if (addWatchers.has(button)) return;
        const delay = 100;
        const maximumAttempts = 50;
        let attempts = 0;
        const check = () => {
          attempts += 1;
          if (isActive(button)) {
            addWatchers.delete(button);
            renderButton(button, true);
            showToast("Added to the wishlist.");
            return;
          }
          if (attempts >= maximumAttempts || !button.isConnected) {
            addWatchers.delete(button);
            return;
          }
          const timer2 = setTimeout(check, delay);
          addWatchers.set(button, timer2);
        };
        const timer = setTimeout(check, delay);
        addWatchers.set(button, timer);
      }
      function handleClick(event) {
        if (!(event.target instanceof Element)) return;
        const button = event.target.closest(BUTTON_SELECTOR2);
        if (!(button instanceof HTMLElement)) return;
        if (!isActive(button)) {
          watchForNativeAddition(button);
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        if (busyButtons.has(button)) return;
        removeFromWishlist(button);
      }
      document.querySelectorAll(BUTTON_SELECTOR2).forEach((button) => {
        if (button instanceof HTMLElement) {
          renderButton(button, isActive(button));
        }
      });
      document.addEventListener("click", handleClick, true);
    }
  };

  // src/modules/favorite-authors-infinite-scroll.js
  var SELECTORS = Object.freeze({
    page: ".my-circle-page",
    list: ".my-circle-page .circle-list",
    card: ".circle-content",
    row: ".circle-upper",
    name: "h2.page-single-arr-anchor",
    actions: ".btns",
    pagination: ".my-circle-page .pagenavi",
    form: "#form1",
    transactionId: "#form1 input[name='transactionid']"
  });
  var PAGE_DELAY_MS = 100;
  var MAX_REQUEST_ATTEMPTS = 2;
  var FA_STYLES = `
  .my-circle-page
  .circle-list
  .circle-content
  .circle-upper.mb-fa-author-row {
      display: grid !important;
      grid-template-columns: 25% minmax(0, 75%) !important;
      align-items: center !important;
      column-gap: 0 !important;
      row-gap: 0 !important;
  }

  .my-circle-page
  .circle-list
  .circle-content
  .mb-fa-author-name {
      grid-column: 1 !important;
      box-sizing: border-box !important;
      width: 100% !important;
      min-width: 0 !important;
      max-width: 100% !important;
      margin: 0 !important;
      padding-right: 12px !important;
      overflow-wrap: anywhere !important;
  }

  .my-circle-page
  .circle-list
  .circle-content
  .mb-fa-author-actions {
      grid-column: 2 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
      flex-wrap: wrap !important;
      float: none !important;
      position: static !important;
      inset: auto !important;
      transform: none !important;
      box-sizing: border-box !important;
      width: 100% !important;
      min-width: 0 !important;
      margin: 0 !important;
      gap: 6px 8px !important;
  }

  .my-circle-page
  .circle-list
  .circle-content
  .mb-fa-author-actions > p {
      display: block !important;
      float: none !important;
      position: static !important;
      inset: auto !important;
      transform: none !important;
      width: auto !important;
      margin: 0 !important;
  }

  .my-circle-page
  .circle-list
  .circle-content
  .mb-fa-author-actions > p > a {
      display: inline-flex !important;
      align-items: center !important;
      width: auto !important;
      min-height: 0 !important;
      white-space: nowrap !important;
  }

  .my-circle-page .mb-fa-pagination-hidden {
      display: none !important;
  }

  #mb-fa-load-status {
      box-sizing: border-box;
      width: 100%;
      margin: 14px 0 0;
      padding: 10px 12px;
      border: 1px solid rgba(127, 127, 127, 0.35);
      border-radius: 4px;
      background: rgba(127, 127, 127, 0.08);
      color: inherit;
      line-height: 1.5;
  }

  #mb-fa-load-status.mb-fa-loading::before {
      content: "";
      display: inline-block;
      box-sizing: border-box;
      width: 0.9em;
      height: 0.9em;
      margin-right: 0.55em;
      border: 2px solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      vertical-align: -0.08em;
      animation: mb-fa-spin 0.8s linear infinite;
  }

  #mb-fa-load-status.mb-fa-error {
      font-weight: 600;
  }

  @keyframes mb-fa-spin {
      to {
          transform: rotate(360deg);
      }
  }
`;
  var FavoriteAuthorsInfiniteScrollModule = {
    id: "favorite-authors-infinite-scroll",
    name: "Favorite Authors Infinite Scroll",
    lifecycle: "document-idle",
    matches(context) {
      return context.route === "melonbooks-favorite-authors" || context.location.pathname.includes("favorite_author.php");
    },
    async init(context) {
      const pageElement = document.querySelector(SELECTORS.page);
      const listElement = document.querySelector(SELECTORS.list);
      if (!pageElement || !listElement) {
        return;
      }
      const formElement = document.querySelector(SELECTORS.form);
      const paginationElement = document.querySelector(SELECTORS.pagination);
      injectStyle("favorite-authors-infinite-scroll", FA_STYLES);
      function formatCards(root) {
        const cards = root.matches?.(SELECTORS.card) ? [root] : Array.from(root.querySelectorAll(SELECTORS.card));
        for (const card of cards) {
          const row = card.querySelector(SELECTORS.row);
          const authorName = row?.querySelector(SELECTORS.name);
          const actions = row?.querySelector(SELECTORS.actions);
          if (!row || !authorName || !actions) continue;
          row.classList.add("mb-fa-author-row");
          authorName.classList.add("mb-fa-author-name");
          actions.classList.add("mb-fa-author-actions");
          if (authorName.nextElementSibling !== actions) {
            authorName.insertAdjacentElement("afterend", actions);
          }
        }
      }
      function getDirectCards(list) {
        if (!list) return [];
        return Array.from(list.children).filter((child) => child.matches(SELECTORS.card));
      }
      function getAuthorKey(card) {
        const action = card.querySelector(".favorite a[onclick*='author_id']")?.getAttribute("onclick") || "";
        const idMatch = action.match(/["']author_id["']\s*,\s*["'](\d+)["']/i);
        if (idMatch) return `id:${idMatch[1]}`;
        const authorLink = card.querySelector(`${SELECTORS.name} a`);
        const href = authorLink?.getAttribute("href");
        if (href) return `href:${new URL(href, context.location.href).href}`;
        const name = authorLink?.textContent.trim() || card.textContent.trim();
        return `name:${name}`;
      }
      function toPositiveInteger(value) {
        const num = Number.parseInt(String(value || "").trim(), 10);
        return Number.isInteger(num) && num > 0 ? num : 0;
      }
      function getCurrentPage(sourceDoc) {
        const currentLink = sourceDoc.querySelector(`${SELECTORS.pagination} a.current`);
        const currentFromLink = toPositiveInteger(currentLink?.getAttribute("title") || currentLink?.textContent);
        if (currentFromLink) return currentFromLink;
        const hiddenPage = sourceDoc.querySelector(`${SELECTORS.form} input[name='pageno']`);
        return toPositiveInteger(hiddenPage?.value) || 1;
      }
      function getHighestKnownPage(sourceDoc) {
        let highestPage = getCurrentPage(sourceDoc);
        const pagination = sourceDoc.querySelector(SELECTORS.pagination);
        if (!pagination) return highestPage;
        for (const el of pagination.querySelectorAll("a, [onclick]")) {
          const onclick = el.getAttribute("onclick") || "";
          const movePageMatch = onclick.match(/movePage\s*\(\s*["']?(\d+)/i);
          if (movePageMatch) {
            highestPage = Math.max(highestPage, Number(movePageMatch[1]));
          }
          const titlePage = toPositiveInteger(el.getAttribute("title"));
          if (titlePage) highestPage = Math.max(highestPage, titlePage);
          const href = el.getAttribute("href");
          if (href && href !== "#") {
            try {
              const hrefPage = toPositiveInteger(new URL(href, context.location.href).searchParams.get("pageno"));
              if (hrefPage) highestPage = Math.max(highestPage, hrefPage);
            } catch {
            }
          }
        }
        return highestPage;
      }
      function createStatusElement() {
        const existing = document.getElementById("mb-fa-load-status");
        if (existing) return existing;
        const status = document.createElement("div");
        status.id = "mb-fa-load-status";
        status.className = "mb-fa-loading";
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        listElement.insertAdjacentElement("afterend", status);
        return status;
      }
      function setStatus(statusElement2, message, state = "loading") {
        if (!statusElement2) return;
        statusElement2.classList.toggle("mb-fa-loading", state === "loading");
        statusElement2.classList.toggle("mb-fa-error", state === "error");
        statusElement2.textContent = message;
      }
      function delay(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
      }
      async function fetchHtmlDocument(requestUrl, options) {
        let lastError = null;
        for (let attempt = 1; attempt <= MAX_REQUEST_ATTEMPTS; attempt += 1) {
          try {
            const response = await fetch(requestUrl.href, {
              ...options,
              credentials: "same-origin",
              cache: "no-store",
              redirect: "follow",
              headers: {
                Accept: "text/html,application/xhtml+xml",
                ...options.headers || {}
              }
            });
            if (!response.ok) {
              throw new Error(`HTTP ${response.status} ${response.statusText}`);
            }
            const html = await response.text();
            const pageDoc = new DOMParser().parseFromString(html, "text/html");
            if (!pageDoc.querySelector(SELECTORS.list)) {
              throw new Error("The response did not contain the Favorite Authors list.");
            }
            return pageDoc;
          } catch (err) {
            lastError = err;
            if (attempt < MAX_REQUEST_ATTEMPTS) {
              await delay(350 * attempt);
            }
          }
        }
        throw lastError || new Error("Unknown page-loading error.");
      }
      function assertExpectedPage(pageDoc, expectedPage) {
        const actualPage = getCurrentPage(pageDoc);
        if (actualPage !== expectedPage) {
          throw new Error(`Requested page ${expectedPage}, but the server returned page ${actualPage}.`);
        }
      }
      async function requestPageByPost(pageNumber2) {
        const action = formElement.getAttribute("action") || context.location.href;
        const requestUrl = new URL(action, context.location.href);
        const body = new URLSearchParams();
        for (const [name, value] of new FormData(formElement).entries()) {
          body.append(name, String(value));
        }
        body.set("mode", "");
        body.set("author_id", "");
        body.set("pageno", String(pageNumber2));
        return fetchHtmlDocument(requestUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
          },
          body: body.toString()
        });
      }
      async function requestPageByGet(pageNumber2) {
        const requestUrl = new URL(context.location.href);
        requestUrl.searchParams.set("pageno", String(pageNumber2));
        return fetchHtmlDocument(requestUrl, { method: "GET" });
      }
      async function fetchPageDocument(pageNumber2) {
        let postError = null;
        if (formElement) {
          try {
            const postDoc = await requestPageByPost(pageNumber2);
            assertExpectedPage(postDoc, pageNumber2);
            return postDoc;
          } catch (err) {
            postError = err;
            console.warn(`[Melonbooks Favorite Authors] POST loading failed for page ${pageNumber2}. Trying GET.`, err);
          }
        }
        try {
          const getDoc = await requestPageByGet(pageNumber2);
          assertExpectedPage(getDoc, pageNumber2);
          return getDoc;
        } catch (getErr) {
          const combined = new Error(`Both POST and GET failed for favorite authors page ${pageNumber2}.`);
          combined.cause = { postError, getErr };
          throw combined;
        }
      }
      function updateTransactionId(pageDoc) {
        const nextTransactionId = pageDoc.querySelector(SELECTORS.transactionId)?.value;
        const currentTransactionId = document.querySelector(SELECTORS.transactionId);
        if (nextTransactionId && currentTransactionId) {
          currentTransactionId.value = nextTransactionId;
        }
      }
      formatCards(listElement);
      const loadedAuthorKeys = /* @__PURE__ */ new Set();
      for (const card of getDirectCards(listElement)) {
        loadedAuthorKeys.add(getAuthorKey(card));
      }
      let loadedAuthorCount = loadedAuthorKeys.size;
      const currentPage = getCurrentPage(document);
      let totalPages = Math.max(currentPage, getHighestKnownPage(document));
      if (!paginationElement || totalPages <= currentPage) {
        return;
      }
      const statusElement = createStatusElement();
      paginationElement.classList.add("mb-fa-pagination-hidden");
      let pageNumber = currentPage + 1;
      let loadedPageCount = 1;
      while (pageNumber <= totalPages) {
        setStatus(
          statusElement,
          `Loading favorite authors page ${pageNumber} of ${totalPages}. ${loadedAuthorCount} authors loaded.`
        );
        let pageDoc;
        try {
          pageDoc = await fetchPageDocument(pageNumber);
        } catch (err) {
          console.error(`[Melonbooks Favorite Authors] Could not load page ${pageNumber}.`, err);
          paginationElement.classList.remove("mb-fa-pagination-hidden");
          setStatus(
            statusElement,
            `Automatic loading stopped at page ${pageNumber}. ${loadedAuthorCount} authors were loaded. The original page controls have been restored.`,
            "error"
          );
          return;
        }
        updateTransactionId(pageDoc);
        totalPages = Math.max(totalPages, getHighestKnownPage(pageDoc));
        const pageList = pageDoc.querySelector(SELECTORS.list);
        const fragment = document.createDocumentFragment();
        let addedOnThisPage = 0;
        for (const sourceCard of getDirectCards(pageList)) {
          const card = document.importNode(sourceCard, true);
          const authorKey = getAuthorKey(card);
          if (loadedAuthorKeys.has(authorKey)) continue;
          loadedAuthorKeys.add(authorKey);
          card.dataset.mbFaSourcePage = String(pageNumber);
          formatCards(card);
          fragment.appendChild(card);
          addedOnThisPage += 1;
        }
        listElement.appendChild(fragment);
        loadedAuthorCount += addedOnThisPage;
        loadedPageCount += 1;
        pageNumber += 1;
        if (pageNumber <= totalPages) {
          await delay(PAGE_DELAY_MS);
        }
      }
      setStatus(statusElement, `All ${loadedAuthorCount} favorite authors were loaded from ${loadedPageCount} pages.`, "complete");
    }
  };

  // src/modules/wishlist-infinite-scroll.js
  var PRELOAD_DISTANCE = 1200;
  var STATUS_ID = "mb-wishlist-infinite-scroll-status";
  var INITIALIZED_ATTRIBUTE = "data-mb-wishlist-infinite-scroll-initialized";
  var WishlistInfiniteScrollModule = {
    id: "wishlist-infinite-scroll",
    name: "Wishlist Infinite Scroll",
    lifecycle: "document-idle",
    matches(context) {
      return context.route === "melonbooks-wishlist" || context.location.pathname.includes("favorite.php");
    },
    init(context) {
      const itemList = document.querySelector(".my-page.my-circle-page > .item-list > ul") || document.querySelector(".my-page .item-list > ul");
      const pageForm = document.querySelector("#form1");
      const paginator = document.querySelector(".pagenavi");
      if (!itemList || !pageForm) {
        return;
      }
      if (itemList.hasAttribute(INITIALIZED_ATTRIBUTE)) {
        return;
      }
      itemList.setAttribute(INITIALIZED_ATTRIBUTE, "1");
      function isProductItem(item) {
        if (!item || item.nodeType !== Node.ELEMENT_NODE || item.tagName !== "LI" || item.classList.contains("item-list__placeholder")) {
          return false;
        }
        return [...item.classList].some((name) => /^product_\d+$/.test(name)) || Boolean(item.querySelector('input[name="product_id"]')) || Boolean(item.querySelector('a[href*="product_id="]'));
      }
      function getCurrentPage(doc) {
        const formPage = doc.querySelector('#form1 input[name="pageno"]')?.value;
        const currentLink = doc.querySelector(".pagenavi a.current");
        const currentLinkPage = currentLink?.getAttribute("title") || currentLink?.textContent?.trim();
        const page = Number.parseInt(formPage || currentLinkPage || "1", 10);
        return Number.isFinite(page) && page > 0 ? page : 1;
      }
      function getMaxPage(doc) {
        const pages = [getCurrentPage(doc)];
        for (const link of doc.querySelectorAll(".pagenavi a")) {
          const titlePage = Number.parseInt(link.getAttribute("title") || "", 10);
          if (Number.isFinite(titlePage)) {
            pages.push(titlePage);
          }
          const onclick = link.getAttribute("onclick") || "";
          const match = onclick.match(/movePage\s*\(\s*['"]?(\d+)/i);
          if (match) {
            pages.push(Number.parseInt(match[1], 10));
          }
        }
        return Math.max(...pages);
      }
      function getItemKey(item) {
        const productClass = [...item.classList].find((name) => /^product_\d+$/.test(name));
        if (productClass) {
          return productClass;
        }
        const productInput = item.querySelector('input[name="product_id"]');
        if (productInput?.value) {
          return `product_${productInput.value}`;
        }
        const productLink = item.querySelector('a[href*="product_id="]');
        if (!productLink) {
          return null;
        }
        try {
          const url = new URL(productLink.getAttribute("href"), context.location.href);
          const productId2 = url.searchParams.get("product_id");
          return productId2 ? `product_${productId2}` : null;
        } catch {
          return null;
        }
      }
      let currentPage = getCurrentPage(document);
      let maxPage = getMaxPage(document);
      let loading = false;
      let finished = currentPage >= maxPage;
      let retryBlocked = false;
      let observer = null;
      let dedupeInProgress = false;
      const loadedPages = /* @__PURE__ */ new Set([currentPage]);
      const itemKeys = /* @__PURE__ */ new Set();
      function removeDuplicateProducts() {
        if (dedupeInProgress) {
          return;
        }
        dedupeInProgress = true;
        try {
          const seen = /* @__PURE__ */ new Set();
          for (const item of [...itemList.children]) {
            if (!isProductItem(item)) {
              continue;
            }
            const key = getItemKey(item);
            if (!key) {
              continue;
            }
            if (seen.has(key)) {
              item.remove();
              continue;
            }
            seen.add(key);
          }
          itemKeys.clear();
          for (const key of seen) {
            itemKeys.add(key);
          }
        } finally {
          dedupeInProgress = false;
        }
      }
      function hasLiveProductKey(key) {
        if (!key) {
          return false;
        }
        for (const item of itemList.children) {
          if (isProductItem(item) && getItemKey(item) === key) {
            return true;
          }
        }
        return false;
      }
      removeDuplicateProducts();
      const dedupeObserver = new MutationObserver((mutations) => {
        if (mutations.some(
          (mutation) => [...mutation.addedNodes].some(
            (node) => node.nodeType === Node.ELEMENT_NODE && node.tagName === "LI"
          )
        )) {
          removeDuplicateProducts();
        }
      });
      dedupeObserver.observe(itemList, { childList: true });
      const existingStatus = document.getElementById(STATUS_ID);
      const status = existingStatus || document.createElement("div");
      if (!existingStatus) {
        status.id = STATUS_ID;
        status.setAttribute("aria-live", "polite");
        status.style.cssText = "text-align:center;padding:14px 8px;font-size:12px;opacity:.75;min-height:16px";
        itemList.closest(".item-list")?.after(status);
      }
      function setStatus(message) {
        status.textContent = message;
      }
      function finish() {
        finished = true;
        loading = false;
        observer?.disconnect();
        if (paginator) {
          paginator.hidden = true;
        }
        status.onclick = null;
        status.style.cursor = "";
        setStatus("All wishlist items loaded.");
      }
      if (finished) {
        finish();
        return;
      }
      if (paginator) {
        paginator.hidden = true;
      }
      function serializePageForm(page) {
        const params = new URLSearchParams();
        for (const control of pageForm.elements) {
          if (!control.name || control.disabled) {
            continue;
          }
          if ((control.type === "checkbox" || control.type === "radio") && !control.checked) {
            continue;
          }
          params.append(control.name, control.value);
        }
        params.set("pageno", String(page));
        return params;
      }
      async function fetchPage(page) {
        const action = new URL(
          pageForm.getAttribute("action") || context.location.href,
          context.location.href
        );
        const response = await fetch(action.href, {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
          },
          body: serializePageForm(page).toString()
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return new DOMParser().parseFromString(await response.text(), "text/html");
      }
      function syncTransactionId(doc) {
        const newToken = doc.querySelector('#form1 input[name="transactionid"]')?.value;
        const currentToken = pageForm.querySelector('input[name="transactionid"]');
        if (newToken && currentToken) {
          currentToken.value = newToken;
        }
      }
      function prepareImportedItem(item, page, index) {
        const suffix = `mbis_${page}_${index}`;
        item.dataset.mbInfinitePage = String(page);
        for (const form of item.querySelectorAll("form")) {
          form.id = `${suffix}_form`;
          form.name = `${suffix}_form`;
          const modeInput = form.querySelector('input[name="mode"]');
          if (modeInput) {
            modeInput.id = `${suffix}_mode`;
          }
        }
        for (const link of item.querySelectorAll('a[title="\u30EA\u30B9\u30C8\u304B\u3089\u524A\u9664"]')) {
          link.removeAttribute("onclick");
          link.addEventListener("click", (event) => {
            event.preventDefault();
            const form = link.closest("form");
            const modeInput = form?.querySelector('input[name="mode"]');
            if (!form || !modeInput) {
              return;
            }
            modeInput.value = "delete_favorite";
            form.action = "?";
            form.submit();
          });
        }
        for (const link of item.querySelectorAll("a.cart_in_button")) {
          link.removeAttribute("onclick");
          link.addEventListener("click", (event) => {
            event.preventDefault();
            link.closest("form")?.submit();
          });
        }
        for (const button of item.querySelectorAll("a.cart_select_button")) {
          button.addEventListener("click", (event) => {
            event.preventDefault();
            const wrapper = button.closest("p.favorite.cart_select");
            const input = wrapper?.querySelector("input.chProductId");
            if (!wrapper || !input) {
              return;
            }
            if (input.checked) {
              wrapper.classList.add("select");
              wrapper.classList.remove("selected");
            } else {
              wrapper.classList.add("selected");
              wrapper.classList.remove("select");
            }
            input.click();
          });
        }
        for (const image of item.querySelectorAll("img[data-src]")) {
          if (image.dataset.src) {
            image.src = image.dataset.src;
          }
        }
      }
      function getPlaceholderInsertionPoint() {
        return itemList.querySelector(":scope > li.item-list__placeholder");
      }
      function appendItems(doc, page) {
        const incomingList = doc.querySelector(".my-page.my-circle-page > .item-list > ul") || doc.querySelector(".my-page .item-list > ul");
        if (!incomingList) {
          return 0;
        }
        removeDuplicateProducts();
        const fragment = document.createDocumentFragment();
        const pendingKeys = /* @__PURE__ */ new Set();
        let added = 0;
        [...incomingList.children].forEach((sourceItem, index) => {
          if (!isProductItem(sourceItem)) {
            return;
          }
          const key = getItemKey(sourceItem);
          if (key && (itemKeys.has(key) || pendingKeys.has(key) || hasLiveProductKey(key))) {
            return;
          }
          const item = document.importNode(sourceItem, true);
          prepareImportedItem(item, page, index + 1);
          fragment.appendChild(item);
          if (key) {
            pendingKeys.add(key);
          }
          added += 1;
        });
        if (added === 0) {
          return 0;
        }
        const insertionPoint = getPlaceholderInsertionPoint();
        itemList.insertBefore(fragment, insertionPoint);
        for (const key of pendingKeys) {
          itemKeys.add(key);
        }
        removeDuplicateProducts();
        return added;
      }
      function maybeLoadMore() {
        if (loading || finished || retryBlocked) {
          return;
        }
        const preloadBottom = window.innerHeight + PRELOAD_DISTANCE;
        if (status.getBoundingClientRect().top <= preloadBottom) {
          loadNextPage();
        }
      }
      async function loadNextPage() {
        if (loading || finished || retryBlocked) {
          return;
        }
        const nextPage = currentPage + 1;
        if (nextPage > maxPage || loadedPages.has(nextPage)) {
          finish();
          return;
        }
        loading = true;
        setStatus(`Loading wishlist page ${nextPage}...`);
        try {
          const doc = await fetchPage(nextPage);
          const added = appendItems(doc, nextPage);
          syncTransactionId(doc);
          loadedPages.add(nextPage);
          currentPage = nextPage;
          maxPage = Math.max(maxPage, getMaxPage(doc));
          if (added === 0 && currentPage < maxPage) {
            setStatus("");
            return;
          }
          if (currentPage >= maxPage) {
            finish();
            return;
          }
          setStatus("");
        } catch (error) {
          console.error("[Melonbooks Wishlist Infinite Scroll]", error);
          retryBlocked = true;
          setStatus(`Failed to load wishlist page ${nextPage}. Click here to retry.`);
          status.style.cursor = "pointer";
          status.onclick = () => {
            status.onclick = null;
            status.style.cursor = "";
            retryBlocked = false;
            loadNextPage();
          };
          if (paginator) {
            paginator.hidden = false;
          }
        } finally {
          loading = false;
          if (!finished) {
            requestAnimationFrame(() => maybeLoadMore());
          }
        }
      }
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            loadNextPage();
          }
        },
        {
          root: null,
          rootMargin: `${PRELOAD_DISTANCE}px 0px`,
          threshold: 0
        }
      );
      observer.observe(status);
      maybeLoadMore();
    }
  };

  // src/main.js
  var modules = [
    ForceDetailThumbnailsModule,
    CartLayoutModule,
    CartDuplicateWarningModule,
    HeadingTranslatorModule,
    ProductInfoLayoutModule,
    SearchColumnsModule,
    ExtendedSearchResultsModule,
    ForceListingImagesModule,
    ListingHoverModule,
    OrdersGridInfiniteScrollModule,
    OrderStatusColorsModule,
    FavoriteCircleToggleModule,
    FavoriteAuthorToggleModule,
    WishlistToggleModule,
    FavoriteAuthorsInfiniteScrollModule,
    WishlistInfiniteScrollModule
  ];
  function registerMenuCommands() {
    if (typeof GM_registerMenuCommand !== "function") {
      Logger.debug("GM_registerMenuCommand is unavailable; userscript menu commands were not registered.");
      return;
    }
    const moduleId = HeadingTranslatorModule.id;
    const enabled = Settings.isModuleEnabled(moduleId);
    const action = enabled ? "Disable" : "Enable";
    GM_registerMenuCommand(`${action} English Heading Translator`, () => {
      Settings.setModuleEnabled(moduleId, !enabled);
      window.location.reload();
    });
  }
  function bootstrap() {
    const context = createExecutionContext();
    const isDebug = Settings.isDebugEnabled();
    Logger.setDebug(isDebug);
    registerMenuCommands();
    Logger.debug(`Initializing Melonbooks Enhanced v${ScriptInfo.version} on route: ${context.route}`);
    for (const mod of modules) {
      if (!Settings.isModuleEnabled(mod.id)) {
        Logger.debug(`Module ${mod.id} is disabled by settings.`);
        continue;
      }
      try {
        if (!mod.matches(context)) {
          Logger.debug(`Module ${mod.id} did not match route ${context.route}.`);
          continue;
        }
        const timing = mod.lifecycle || "document-start";
        Logger.debug(`Scheduling module ${mod.id} at lifecycle [${timing}].`);
        runAt(timing, withErrorBoundary(mod.id, () => {
          Logger.debug(`Executing module ${mod.id}...`);
          mod.init(context);
        }));
      } catch (err) {
        Logger.moduleError(mod.id, "Failed during module scheduling or match check:", err);
      }
    }
  }
  bootstrap();
})();
