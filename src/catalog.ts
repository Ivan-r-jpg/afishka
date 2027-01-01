import { createCard } from './card.js';
import {
  calculateStats,
  countByCategory,
  filterByCategory,
  getComparator,
} from './collection.js';
import { isAbortError } from './errors.js';
import type { EventService } from './event-service.js';
import { EVENT_COUNT_FORMS, formatCategory, pluralize } from './format.js';
import { withTimeout } from './latest-request.js';
import { renderStats } from './stats.js';
import type { EventItem } from './types/event.js';
import type { FilterState } from './types/filter-state.js';

export const CATALOG_TIMEOUT_MS = 5000;

export interface EmptyStateOptions {
  query?: string;
  category?: FilterState['category'];
  onReset?: (() => void) | null;
}

export interface CatalogView {
  list: HTMLDivElement;
  cardTemplate: HTMLTemplateElement;
  resultsCount: HTMLParagraphElement;
  statsPanel: HTMLDListElement;
  favoritesCounter: HTMLParagraphElement;
}

function buildEmptyMessage({
  query = '',
  category = 'all',
}: EmptyStateOptions): string {
  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery !== '';

  if (hasQuery && category !== 'all') {
    return `За запитом «${trimmedQuery}» у категорії «${formatCategory(category)}» нічого не знайдено.`;
  }

  if (hasQuery) {
    return `За запитом «${trimmedQuery}» нічого не знайдено.`;
  }

  if (category !== 'all') {
    return `У категорії «${formatCategory(category)}» наразі немає подій.`;
  }

  return 'У каталозі наразі немає жодної події.';
}

export function createEmptyState(
  options: EmptyStateOptions = {},
): HTMLDivElement {
  const { query = '', category = 'all', onReset = null } = options;
  const hasActiveFilters = query.trim() !== '' || category !== 'all';

  const box = document.createElement('div');
  box.className = 'events-list__empty';

  const messageEl = document.createElement('p');
  messageEl.textContent = buildEmptyMessage(options);
  box.append(messageEl);

  if (hasActiveFilters && onReset !== null) {
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'button button--secondary';
    resetBtn.textContent = 'Скинути фільтри';
    resetBtn.addEventListener('click', onReset);
    box.append(resetBtn);
  }

  return box;
}

export function renderCatalog(
  items: readonly EventItem[],
  container: HTMLElement,
  template: HTMLTemplateElement,
  options: EmptyStateOptions = {},
): number {
  const { query = '', category = 'all', onReset = null } = options;

  if (items.length === 0) {
    container.replaceChildren(createEmptyState({ query, category, onReset }));
    return 0;
  }

  const cards = items.map((item) => createCard(item, template, query));
  container.replaceChildren(...cards);
  return cards.length;
}

function isTimeoutError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'TimeoutError';
}

export function showLoading(view: CatalogView): void {
  view.resultsCount.textContent = 'Завантаження…';
  view.list.setAttribute('aria-busy', 'true');
  view.statsPanel.replaceChildren();

  const loadingBox = document.createElement('div');
  loadingBox.className = 'events-list__loading';

  const text = document.createElement('p');
  text.textContent = 'Завантаження подій…';
  loadingBox.append(text);

  view.list.replaceChildren(loadingBox);
}

export function showError(view: CatalogView, error: unknown): void {
  const timedOut = isTimeoutError(error);

  view.list.removeAttribute('aria-busy');
  view.statsPanel.replaceChildren();
  view.favoritesCounter.textContent = `У вибраному 0 ${pluralize(0, EVENT_COUNT_FORMS)}`;
  view.resultsCount.textContent = timedOut
    ? 'Перевищено час очікування відповіді'
    : 'Не вдалося завантажити події';

  const errorBox = document.createElement('div');
  errorBox.className = 'events-list__error';
  errorBox.setAttribute('role', 'alert');

  const text = document.createElement('p');
  text.textContent = timedOut
    ? 'Час очікування відповіді від сервісу минув. Спробуйте повторити запит пізніше.'
    : 'Не вдалося завантажити каталог подій. Сервіс тимчасово недоступний.';
  errorBox.append(text);

  view.list.replaceChildren(errorBox);
}

export function showItems(
  view: CatalogView,
  state: FilterState,
  items: readonly EventItem[],
  onReset: () => void,
): void {
  const visibleEvents = filterByCategory(items, state.category).toSorted(
    getComparator(state.sort),
  );
  const stats = calculateStats(visibleEvents);
  const categoryCounts = countByCategory(visibleEvents);

  view.list.removeAttribute('aria-busy');

  renderCatalog(visibleEvents, view.list, view.cardTemplate, {
    query: state.query,
    category: state.category,
    onReset,
  });

  renderStats(stats, categoryCounts, view.statsPanel);

  const word = pluralize(visibleEvents.length, EVENT_COUNT_FORMS);
  view.resultsCount.textContent = `Знайдено ${visibleEvents.length} ${word}`;
  view.favoritesCounter.textContent = `У вибраному 0 ${pluralize(0, EVENT_COUNT_FORMS)}`;
}

export async function loadCatalog(
  service: EventService,
  view: CatalogView,
  state: FilterState,
  signal: AbortSignal,
  onReset: () => void,
): Promise<readonly EventItem[] | null> {
  showLoading(view);
  const requestSignal = withTimeout(signal, CATALOG_TIMEOUT_MS);

  try {
    const items =
      state.query.trim() === ''
        ? await service.getEvents(requestSignal)
        : await service.searchEvents(state.query, requestSignal);

    if (signal.aborted) {
      return null;
    }

    showItems(view, state, items, onReset);
    return items;
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return null;
    }

    showError(view, error);
    console.error(error);
    return null;
  }
}