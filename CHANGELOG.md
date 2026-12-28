# Changelog

All notable changes to **Melonbooks Enhanced** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.6.0] - 2026-12-28

### Added
- Open the original sidebar from the breadcrumb row. The sidebar and thumbnail buttons blink until first used.
- Show the Melonbooks favicon in the userscript manager.

### Changed
- Use full-width grids with 5px gaps on search, circle, and publisher pages.
- Choose a thumbnail size or set the number of items per row to fill the available width. Search and circle pages share settings, while publisher pages save their own.

### Fixed
- Restore the thumbnail settings button if the page removes it.

## [1.5.5] - 2026-12-23

### Added
- Add filters to hide sold-out items and e-books on search, circle, and maker pages. Filter choices persist across visits.

### Changed
- Display cart and checkout items in full-width grids with larger covers, product details on hover or keyboard focus, and compact quantity controls beside each price.
- Keep checkout items grouped by release window, with a full-width heading above each group.

## [1.5.4] - 2026-12-23

### Fixed
- Move the coupon section below the like and bookmark buttons and above Tags, with 16px of space above the coupons.
- Center the selected quantity and move the dropdown arrow to the right so it no longer overlaps the number.

## [1.5.3] - 2026-12-23

### Fixed
- Restore 500-result loading and grouped pagination on search pages without a native page-size menu. These pages now offer a 100/500 selector beside the result count.

## [1.5.2] - 2026-12-09

### Changed
- Compact the expanded search filters and fit more category choices per row on wide screens.

## [1.5.1] - 2026-12-09

### Changed
- Reduce search page padding and tighten the spacing between product cards.

## [1.5.0] - 2026-12-09

### Added
- **Extended Search Results** adds a 500-product option and groups native search pages. The loaded count appears only when a page fails.

## [1.4.2] - 2026-12-09

### Fixed
- Restore listing hover details and shopping controls on search results that wrap product cards in a tracking container.

## [1.4.1] - 2026-11-07

### Fixed
- **Listing Hover** now keeps the original cart/preorder links in Melonbooks' native action container so its JavaScript cart handlers can still intercept clicks. Visible proxy buttons forward clicks to the originals instead of navigating to product pages.
- Preserve the original resale request action and its click handling in listing rows.

---

## [1.4.0] - 2026-09-08

### Added
- Extended **English Heading Translator** with recurring Melonbooks event translations using separate exact, dynamic, and prefix rule sets.
- Added dynamic numbering support for Comiket, COMITIA, Kansai COMITIA, Comic Treasure, Reitaisai, Autumn Reitaisai, Nijisousaku, Sensei no Archive, Bokura no Love Live!, Utahime Teien, Futaket, Kemoket, New Year Kemoket, ShotaFes, Bungaku Flea Market locations, Odekake Live in Sapporo, Sendai Comike, and Puniket.
- Added year, season, and date-aware translations for Super Heroine Time, Sunshine Creation, Sunrise Creation Kyoto, TRC Only Live, Kansai Only Festa, Comic Live in Nagoya Winter Special, and Touhou Melon.
- Added exact translations for stable recurring event headings and prefix translations that preserve changing suffixes for Heroine MIX, Naval Base Friendship Day, and Original Doujin Festival.
- Added compatibility handling for optional Comic Treasure stars, abbreviated/full Sensei no Archive names, and Arabic or kanji Reitaisai numbering.

---

## [1.3.0] - 2026-09-07

### Added
- Added **Order Status Colors** for Melonbooks MY Orders pages.
- `ご予約` is orange, `出荷準備を開始しました` is yellow, `発送が完了しました` is blue, and `受取済み` is green.
- Any other non-empty order status is highlighted red so unrecognized states are immediately visible.
- Status coloring is applied to both the `注文状況` heading cell and its status cell, including order blocks loaded later by infinite scroll.

---

## [1.1.0] - 2026-09-07

### Changed
- Refactored module scheduling so DOM-dependent enhancements can begin as soon as the page body exists instead of waiting for `DOMContentLoaded`.
- `document-idle` work now begins after DOM readiness without waiting for the full `window.load` event, preventing slow images, fonts, or analytics from delaying enhancements.
- **Cart Duplicate Warning** and **Product Info Layout** now initialize during page construction and observe later DOM additions.
- **Force Detail Thumbnails** now watches for matching product images and replaces placeholders as each image element appears.
- **Force Listing Images** now starts its eager-image observer during page construction instead of deferring startup until `DOMContentLoaded`.
- Existing `document-start` CSS injection and delegated event modules continue to initialize immediately.

---

## [1.0.3] - 2026-08-28

### Changed
- Removed the **VPN Link Handler** from the master userscript so Melonbooks Enhanced no longer runs on Outlook Web.
- Removed the Outlook `@match` entries and the `GM_openInTab` grant from the generated master userscript metadata.
- The VPN link handling functionality is now intended to be installed and maintained as a separate standalone userscript.

---

## [1.0.2] - 2026-08-28

### Fixed
- **Wishlist Infinite Scroll** now prevents duplicate product cards when multiple infinite-scroll instances or overlapping loads append the same wishlist page.
- Added live-DOM product de-duplication keyed by Melonbooks product ID, including a `MutationObserver` safeguard for duplicates inserted after initialization.
- Added a per-list initialization guard and pre-insertion checks against tracked, pending, and already-rendered product IDs.
- Duplicate-only fetched pages no longer terminate infinite scrolling early; the loader advances to the next page instead.

---

## [1.0.1] - 2026-08-28

### Fixed
- **Wishlist Infinite Scroll** now ignores Melonbooks' invisible `.item-list__placeholder` elements and inserts fetched products before them, allowing later pages to fill the remaining positions in the first page's final row.
- Restricted wishlist item detection, duplicate tracking, and imports to actual product entries so layout placeholders are never treated as products.
- Corrected the generated userscript namespace, author, update URL, and download URL to point to the current `Netoxique/Melonbooks-Enhanced` repository.

---

## [1.0.0] - 2026-08-28

### Consolidated Release
- Successfully merged 15 standalone userscripts (representing 14 distinct feature areas) into a unified master userscript bundled with `esbuild`.
- Introduced modular architecture with shared `src/core/` (lifecycle, routing, error isolation, DOM utilities, styles, and storage).
- Complete preservation of legacy script baselines in `legacy/standalone/` verified by SHA-256 integrity tests.

### Features
- **Force Detail Thumbnails** (`force-detail-thumbnails.js`): Unhides and expands product sample images on product detail pages.
- **Cart Duplicate Warning** (`cart-duplicate-warning.js`): Displays clear warning headers and item highlighting when viewing items already in cart or clipboard.
- **English Heading Translator** (`heading-translator.js`): Reconciled English translation dictionary across all Melonbooks page headings.
- **Product Info Layout** (`product-info-layout.js`): Repositions product specifications below cart actions and supports tag expansion.
- **Search Columns Adjuster** (`search-columns.js`): Dynamic column count (2–12) and padding controls for catalog searches.
- **Force Listing Images** (`force-listing-images.js`): Eager lazy-load thumbnail resolution on search results and product listings.
- **Listing Hover & Badges** (`listing-hover.js`): Floating hover metadata cards and clean top-left age badge repositioning.
- **Orders Grid & Infinite Scroll** (`orders-grid-infinite-scroll.js`): Full-width order history view, customizable columns/spacing, default 1-year filter, and infinite scrolling.
- **Favorite Circle Toggle** (`favorite-circle-toggle.js`): In-place add/remove circle favorite buttons with status feedback.
- **Favorite Author Toggle** (`favorite-author-toggle.js`): In-place add/remove author favorite buttons with status feedback.
- **Wishlist Toggle** (`wishlist-toggle.js`): In-place add/remove wishlist items with bookmark state management.
- **Favorite Authors Infinite Scroll** (`favorite-authors-infinite-scroll.js`): Automatically loads and formats all favorite author pages.
- **Wishlist Infinite Scroll** (`wishlist-infinite-scroll.js`): Seamless infinite scrolling on wishlist pages with action re-binding and float clear fixes.
- **VPN Link Handler** (`vpn-link-handler.js`): Outlook Web Safe Link unwrapping, `GM_openInTab` tab launcher, and Melonbooks VPN retry handler.

### Build & Quality
- Added build system `tools/build.mjs` with `--check` verification for CI.
- Added comprehensive unit test suite in `test/`.
- Added GitHub Actions workflow `.github/workflows/build.yml`.
- Added complete architectural and testing documentation in `docs/`.

---

## [0.1.0] – [0.15.0] - 2026-08-28

### Incremental Migration Milestones
- `0.1.0`: Project scaffold, build pipeline, and core utilities.
- `0.2.0`: Migrated Force Detail Thumbnails.
- `0.3.0`: Migrated Cart Duplicate Warning.
- `0.4.0`: Migrated English Heading Translator.
- `0.5.0`: Migrated Product Info Layout.
- `0.6.0`: Migrated Search Columns Adjuster.
- `0.7.0`: Migrated Force Listing Images.
- `0.8.0`: Migrated Listing Hover.
- `0.9.0`: Migrated Orders Grid & Infinite Scroll.
- `0.10.0`: Migrated Favorite Circle Toggle.
- `0.11.0`: Migrated Favorite Author Toggle.
- `0.12.0`: Migrated Wishlist Toggle.
- `0.13.0`: Migrated Favorite Authors Infinite Scroll.
- `0.14.0`: Migrated Wishlist Infinite Scroll.
- `0.15.0`: Migrated VPN Link Handler.
