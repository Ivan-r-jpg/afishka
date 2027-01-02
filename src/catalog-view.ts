import { createCard } from './card.js';
import { calculateStats, countByCategory } from './collection.js';
import { EVENT_COUNT_FORMS, formatCategory, pluralize } from './format.js';
import type { LoadState } from './load-state.js';
import { renderStats } from './stats.js';
import type { EventItem } from './types/event.js';
import type { FilterState } from './types/filter-state.js';

export const SKELETON_COUNT = 6;

export interface CatalogView {
  readonly list: HTMLDivElement;
  readonly cardTemplate: HTMLTemplateElement;
  readonly resultsCount: HTMLParagraphElement;
  readonly statsPanel: HTMLDListElement;
  readonly favoritesCounter: HTMLParagraphElement;
  readonly emptyBox: HTMLDivElement;
  readonly emptyMessage: HTMLParagraphElement;
  readonly resetButton: HTMLButtonElement;
  readonly errorBox: HTMLDivElement;
  readonly errorMessage: HTMLParagraphElement;
  readonly retryButton: HTMLButtonElement;
}

function createSkeletonBlock(modifier: string): HTMLDivElement {
  const block = document.createElement('div');
  block.className = `skeleton-block skeleton-block--${modifier}`;
  return block;
}

function createSkeletonCard(): HTMLElement {
  const card = document.createElement('article');
  card.className = 'event-card event-card--skeleton';
  card.setAttribute('aria-hidden', 'true');

  const body = document.createElement('div');
  body.className = 'event-card__body';
  body.append(createSkeletonBlock('actions'));

  const footer = document.createElement('div');
  footer.className = 'event-card__footer';
  footer.append(
    createSkeletonBlock('footer'),
    createSkeletonBlock('meta'),
  );

  card.append(
    createSkeletonBlock('image'),
    createSkeletonBlock('title'),
    createSkeletonBlock('meta'),
    body,
    createSkeletonBlock('text'),
    footer,
  );

  return card;
}

function createSkeletonCards(count: number): HTMLElement[] {
  return Array.from({ length: count }, () => createSkeletonCard());
}

function buildEmptyMessage(filterState: FilterState): string {
  const trimmedQuery = filterState.query.trim();
  const hasQuery = trimmedQuery !== '';

  if (hasQuery && filterState.category !== 'all') {
    return `Нічого не знайдено за запитом «${trimmedQuery}» у категорії «${formatCategory(filterState.category)}».`;
  }

  if (hasQuery) {
    return `Нічого не знайдено за запитом «${trimmedQuery}».`;
  }

  if (filterState.category !== 'all') {
    return `У категорії «${formatCategory(filterState.category)}» наразі немає подій.`;
  }

  return 'У каталозі наразі немає жодної події.';
}

function resetFavoritesCounter(counterEl: HTMLParagraphElement): void {
  counterEl.textContent = `У вибраному 0 ${pluralize(0, EVENT_COUNT_FORMS)}`;
}

export function renderCatalogState(
  view: CatalogView,
  loadState: LoadState<readonly EventItem[]>,
  filterState: FilterState,
): void {
  switch (loadState.status) {
    case 'loading': {
      view.emptyBox.hidden = true;
      view.errorBox.hidden = true;
      view.retryButton.hidden = true;
      view.statsPanel.replaceChildren();
      view.resultsCount.textContent = 'Завантаження…';
      view.list.hidden = false;
      view.list.setAttribute('aria-busy', 'true');
      view.list.replaceChildren(...createSkeletonCards(SKELETON_COUNT));
      break;
    }

    case 'success': {
      const items = loadState.data;
      const stats = calculateStats(items);
      const categoryCounts = countByCategory(items);
      const cards = items.map((item) =>
        createCard(item, view.cardTemplate, filterState.query),
      );

      view.emptyBox.hidden = true;
      view.errorBox.hidden = true;
      view.retryButton.hidden = true;
      view.list.hidden = false;
      view.list.removeAttribute('aria-busy');
      view.list.replaceChildren(...cards);

      renderStats(stats, categoryCounts, view.statsPanel);

      const word = pluralize(items.length, EVENT_COUNT_FORMS);
      view.resultsCount.textContent = `Знайдено ${items.length} ${word}`;
      resetFavoritesCounter(view.favoritesCounter);
      break;
    }

    case 'empty': {
      const message = buildEmptyMessage(filterState);
      const hasActiveFilters =
        filterState.query.trim() !== '' || filterState.category !== 'all';

      view.errorBox.hidden = true;
      view.retryButton.hidden = true;
      view.list.hidden = true;
      view.list.removeAttribute('aria-busy');
      view.list.replaceChildren();
      view.statsPanel.replaceChildren();
      resetFavoritesCounter(view.favoritesCounter);

      view.emptyMessage.textContent = message;
      view.resetButton.hidden = !hasActiveFilters;
      view.emptyBox.hidden = false;
      view.resultsCount.textContent = message;
      break;
    }

    case 'error': {
      view.emptyBox.hidden = true;
      view.list.hidden = true;
      view.list.removeAttribute('aria-busy');
      view.list.replaceChildren();
      view.statsPanel.replaceChildren();
      resetFavoritesCounter(view.favoritesCounter);

      view.resultsCount.textContent = '';
      view.errorMessage.textContent = loadState.message;
      view.retryButton.hidden = !loadState.canRetry;
      view.errorBox.hidden = false;
      break;
    }

    default: {
      const exhaustive: never = loadState;
      throw new Error(`Невідомий стан завантаження: ${String(exhaustive)}`);
    }
  }
}