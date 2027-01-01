import { handleCatalogClick } from './actions.js';
import { loadCatalog, showItems } from './catalog.js';
import type { CatalogView } from './catalog.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import {
  applyStateToForm,
  readFilterState,
  readStateFromUrl,
  syncStateToUrl,
} from './filters.js';
import { createLatestRequest } from './latest-request.js';
import { createMockService, readMockOptions } from './mock-service.js';
import type { EventItem } from './types/event.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';

const service = createMockService(readMockOptions(window.location.search));

const filtersForm = requireElement('#filters-form', HTMLFormElement);
const view: CatalogView = {
  list: requireElement('.events-list', HTMLDivElement),
  cardTemplate: requireElement('#event-card-template', HTMLTemplateElement),
  resultsCount: requireElement('#results-count', HTMLParagraphElement),
  statsPanel: requireElement('#stats-panel', HTMLDListElement),
  favoritesCounter: requireElement('.favorites-counter', HTMLParagraphElement),
};

const nextSignal = createLatestRequest();
let state: FilterState = readStateFromUrl();
let loadedItems: readonly EventItem[] | null = null;

applyStateToForm(filtersForm, state);

function resetFilters(): void {
  filtersForm.reset();
}

async function refreshCatalog(): Promise<void> {
  syncStateToUrl(state);
  loadedItems = null;
  const items = await loadCatalog(
    service,
    view,
    state,
    nextSignal(),
    resetFilters,
  );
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
      showItems(view, state, loadedItems, resetFilters);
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

view.list.addEventListener('click', (event) => {
  handleCatalogClick(event, view.list, view.favoritesCounter);
});

void refreshCatalog();