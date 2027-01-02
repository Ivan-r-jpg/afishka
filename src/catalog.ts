import { renderCatalogState } from './catalog-view.js';
import type { CatalogView } from './catalog-view.js';
import { filterByCategory, getComparator } from './collection.js';
import { REQUEST_TIMEOUT_MS } from './config.js';
import { isAbortError } from './errors.js';
import type { EventService } from './event-service.js';
import { withTimeout } from './latest-request.js';
import { toErrorState, toListState } from './load-state.js';
import {
  DEFAULT_RETRY_ATTEMPTS,
  DEFAULT_RETRY_BASE_DELAY_MS,
  retry,
} from './retry.js';
import type { EventItem } from './types/event.js';
import type { FilterState } from './types/filter-state.js';

export function showItems(
  view: CatalogView,
  state: FilterState,
  items: readonly EventItem[],
): void {
  const visibleEvents = filterByCategory(items, state.category).toSorted(
    getComparator(state.sort),
  );
  renderCatalogState(view, toListState(visibleEvents), state);
}

export async function loadCatalog(
  service: EventService,
  view: CatalogView,
  state: FilterState,
  signal: AbortSignal,
): Promise<readonly EventItem[] | null> {
  renderCatalogState(view, { status: 'loading' }, state);

  try {
    const items = await retry(
      () => {
        const attemptSignal = withTimeout(signal, REQUEST_TIMEOUT_MS);
        return state.query.trim() === ''
          ? service.getEvents(attemptSignal)
          : service.searchEvents(state.query, attemptSignal);
      },
      {
        attempts: DEFAULT_RETRY_ATTEMPTS,
        baseDelayMs: DEFAULT_RETRY_BASE_DELAY_MS,
        signal,
      },
    );

    if (signal.aborted) {
      return null;
    }

    showItems(view, state, items);
    return items;
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return null;
    }

    renderCatalogState(view, toErrorState(error), state);
    console.error(error);
    return null;
  }
}