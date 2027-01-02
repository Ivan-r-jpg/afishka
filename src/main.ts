import { handleCatalogClick } from './actions.js';
import { loadCatalog, showItems } from './catalog.js';
import type { CatalogView } from './catalog-view.js';
import { readDataSource } from './config.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import {
  applyStateToForm,
  readFilterState,
  readStateFromUrl,
  syncStateToUrl,
} from './filters.js';
import { createService } from './create-service.js';
import { createLatestRequest } from './latest-request.js';
import type { EventItem } from './types/event.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';

const currentUrl = new URL(window.location.href);
const service = createService(
  readDataSource(currentUrl),
  currentUrl.search,
);
const nextSignal = createLatestRequest();

const filtersForm = requireElement('#filters-form', HTMLFormElement);
const view: CatalogView = {
  list: requireElement('.events-list', HTMLDivElement),
  cardTemplate: requireElement('#event-card-template', HTMLTemplateElement),
  resultsCount: requireElement('#results-count', HTMLParagraphElement),
  statsPanel: requireElement('#stats-panel', HTMLDListElement),
  favoritesCounter: requireElement('.favorites-counter', HTMLParagraphElement),
  emptyBox: requireElement('#catalog-empty', HTMLDivElement),
  emptyMessage: requireElement('#catalog-empty-message', HTMLParagraphElement),
  resetButton: requireElement('#catalog-reset-btn', HTMLButtonElement),
  errorBox: requireElement('#catalog-error', HTMLDivElement),
  errorMessage: requireElement('#catalog-error-message', HTMLParagraphElement),
  retryButton: requireElement('#catalog-retry-btn', HTMLButtonElement),
};

let state: FilterState = readStateFromUrl();
let loadedItems: readonly EventItem[] | null = null;

applyStateToForm(filtersForm, state);

async function refreshCatalog(): Promise<void> {
  syncStateToUrl(state);
  loadedItems = null;
  const items = await loadCatalog(service, view, state, nextSignal());
  if (items !== null) {
    loadedItems = items;
  }
}

const handleSearchInput = debounce(() => {
  state = readFilterState(new FormData(filtersForm));
  void refreshCatalog();
}, 250);

filtersForm.addEventListener('input', (event) => {
  if (
    event.target instanceof HTMLInputElement &&
    event.target.name === 'query'
  ) {
    handleSearchInput();
  }
});

filtersForm.addEventListener('change', (event) => {
  if (
    (event.target instanceof HTMLInputElement &&
      event.target.name === 'category') ||
    (event.target instanceof HTMLSelectElement && event.target.name === 'sort')
  ) {
    state = readFilterState(new FormData(filtersForm));
    syncStateToUrl(state);
    if (loadedItems !== null) {
      showItems(view, state, loadedItems);
    } else {
      void refreshCatalog();
    }
  }
});

filtersForm.addEventListener('submit', (event) => {
  event.preventDefault();
  state = readFilterState(new FormData(filtersForm));
  void refreshCatalog();
});

filtersForm.addEventListener('reset', () => {
  state = { ...DEFAULT_STATE };
  void refreshCatalog();
});

view.resetButton.addEventListener('click', () => {
  filtersForm.reset();
});

view.retryButton.addEventListener('click', () => {
  void refreshCatalog();
});

view.list.addEventListener('click', (event) => {
  handleCatalogClick(event, view.list, view.favoritesCounter);
});

void refreshCatalog();