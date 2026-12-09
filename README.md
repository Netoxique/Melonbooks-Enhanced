# Melonbooks Enhanced

A unified, modular, high-performance userscript that consolidates standalone enhancements for browsing, searching, ordering, and managing products on [Melonbooks](https://www.melonbooks.co.jp).

---

## Features

| Feature / Module | Description | Scope |
|---|---|---|
| **Force Detail Thumbnails** | Unhides product sample thumbnail strips on product detail pages. | `/detail/*` |
| **Cart Duplicate Warning** | Displays a warning banner and highlights items already in your cart or clipboard. | `/detail/*` |
| **English Heading Translator** | Automatically translates Japanese section titles and headings across Melonbooks to English with reconciled terminology. | All Melonbooks pages |
| **Product Info Layout** | Repositions product metadata tables below the cart action buttons and handles tag list expansion. | `/detail/*` |
| **Search Columns Adjuster** | Customizes the search results product grid column count (2–12) and side padding with an in-page settings panel. | `/search/*` |
| **Extended Search Results** | Adds a **500** option to the results-per-page menu. Combines up to five native pages per group and shows a loaded count and retry controls if a page fails. | `/search/search.php` |
| **Force Listing Images** | Eagerly resolves and swaps lazy-loaded thumbnails across search and catalog listings. | Catalog / Search listings |
| **Listing Hover & Badges** | Repositions age badges to the top-left and displays an overlay panel on hover containing titles, circles, authors, descriptions, and price tags. | Catalog / Search listings |
| **Orders Grid & Infinite Scroll** | Expands order history to full width, provides column count (2–12) and spacing controls, defaults search range to 1 year, and seamlessly loads all order pages via infinite scroll. | `/mypage/history.php` |
| **Order Status Colors** | Color-coded rows: preorder orange, shipment preparation yellow, shipped blue, received green, and any other status red. | `/mypage/history.php` |
| **Favorite Circle Toggle** | Enables in-place addition or removal of circle favorites with live status indicators without leaving the product page. | `/detail/*` |
| **Favorite Author Toggle** | Enables in-place addition or removal of author favorites with live status indicators without leaving the product page. | `/detail/*` |
| **Wishlist Toggle** | Enables in-place addition or removal of products to/from your wishlist directly from the product detail page. | `/detail/*` |
| **Favorite Authors Infinite Scroll** | Automatically loads all remaining pages of favorite authors and aligns favorite/mail controls beside each author name. | `/mypage/favorite_author.php` |
| **Wishlist Infinite Scroll** | Seamlessly loads subsequent wishlist pages, re-binds product actions, and inserts new products before Melonbooks' invisible row placeholders so page boundaries do not leave empty grid positions. | `/mypage/favorite.php` |

---

## Installation

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/) in your browser.
2. **[Click here to install Melonbooks - Enhancements](https://raw.githubusercontent.com/Netoxique/Melonbooks-Enhanced/main/dist/Melonbooks%20-%20Enhancements.user.js)**.

---

## Configuration & Storage Keys

The script retains full backwards compatibility with all existing storage keys used by the standalone scripts:

| Key | Storage | Default | Purpose |
|---|---|---|---|
| `mb_column_adjuster_column_count` | `localStorage` | `12` | Search results column count |
| `mb_column_adjuster_side_padding` | `localStorage` | `'16px'` | Search results page side padding |
| `melonbooksOrdersColumnCount` | `localStorage` | `5` | Order history products per row |
| `melonbooksOrdersProductSpacingPx` | `localStorage` | `0` | Order history spacing between items |
| `melonbooksOrdersDefaultPeriodApplied:<path>` | `sessionStorage` | `'3'` | Records 1-year filter auto-apply per session |

---

## License

This project is licensed under the [MIT License](LICENSE).
