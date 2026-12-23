import { ScriptInfo } from './script-info.js';
import { Logger, withErrorBoundary } from './core/errors.js';
import { Settings } from './core/storage.js';
import { createExecutionContext } from './core/routing.js';
import { runAt } from './core/lifecycle.js';
import { ForceDetailThumbnailsModule } from './modules/force-detail-thumbnails.js';
import { CartLayoutModule } from './modules/cart-layout.js';
import { CartDuplicateWarningModule } from './modules/cart-duplicate-warning.js';
import { HeadingTranslatorModule } from './modules/heading-translator.js';
import { ProductInfoLayoutModule } from './modules/product-info-layout.js';
import { SearchColumnsModule } from './modules/search-columns.js';
import { ExtendedSearchResultsModule } from './modules/extended-search-results.js';
import { ForceListingImagesModule } from './modules/force-listing-images.js';
import { ListingHoverModule } from './modules/listing-hover.js';
import { OrdersGridInfiniteScrollModule } from './modules/orders-grid-infinite-scroll.js';
import { OrderStatusColorsModule } from './modules/order-status-colors.js';
import { FavoriteCircleToggleModule } from './modules/favorite-circle-toggle.js';
import { FavoriteAuthorToggleModule } from './modules/favorite-author-toggle.js';
import { WishlistToggleModule } from './modules/wishlist-toggle.js';
import { FavoriteAuthorsInfiniteScrollModule } from './modules/favorite-authors-infinite-scroll.js';
import { WishlistInfiniteScrollModule } from './modules/wishlist-infinite-scroll.js';

// Module registry
const modules = [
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
  if (typeof GM_registerMenuCommand !== 'function') {
    Logger.debug('GM_registerMenuCommand is unavailable; userscript menu commands were not registered.');
    return;
  }

  const moduleId = HeadingTranslatorModule.id;
  const enabled = Settings.isModuleEnabled(moduleId);
  const action = enabled ? 'Disable' : 'Enable';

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

      const timing = mod.lifecycle || 'document-start';
      Logger.debug(`Scheduling module ${mod.id} at lifecycle [${timing}].`);

      runAt(timing, withErrorBoundary(mod.id, () => {
        Logger.debug(`Executing module ${mod.id}...`);
        mod.init(context);
      }));
    } catch (err) {
      Logger.moduleError(mod.id, 'Failed during module scheduling or match check:', err);
    }
  }
}

bootstrap();
