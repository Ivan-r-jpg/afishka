import { handleCatalogClick } from './actions.js';
import { renderCatalog } from './catalog.js';
import {
  applyFilters,
  calculateStats,
  countByCategory,
} from './collection.js';
import { EVENTS } from './data.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import {
  applyStateToForm,
  readFilterState,
  readStateFromUrl,
  syncStateToUrl,
} from './filters.js';
import { EVENT_COUNT_FORMS, pluralize } from './format.js';
import { renderStats } from './stats.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import type { FilterState } from './types/filter-state.js';

const filtersForm = requireElement('#filters-form', HTMLFormElement);
const eventsList = requireElement('.events-list', HTMLDivElement);
const cardTemplate = requireElement(
  '#event-card-template',
  HTMLTemplateElement,
);
const favoritesCounter = requireElement(
  '.favorites-counter',
  HTMLParagraphElement,
);
const resultsCount = requireElement('#results-count', HTMLParagraphElement);
const statsPanel = requireElement('#stats-panel', HTMLDListElement);

let state: FilterState = readStateFromUrl();
applyStateToForm(filtersForm, state);

function update(): void {
  const visibleEvents = applyFilters(EVENTS, state);
  const stats = calculateStats(visibleEvents);
  const categoryCounts = countByCategory(visibleEvents);

  renderCatalog(visibleEvents, eventsList, cardTemplate, {
    query: state.query,
    category: state.category,
    totalCount: EVENTS.length,
    onReset: () => filtersForm.reset(),
  });

  renderStats(stats, categoryCounts, statsPanel);

  const word = pluralize(visibleEvents.length, EVENT_COUNT_FORMS);
  resultsCount.textContent = `Знайдено ${visibleEvents.length} ${word} із ${EVENTS.length}`;
  favoritesCounter.textContent = `У вибраному 0 ${pluralize(0, EVENT_COUNT_FORMS)}`;

  syncStateToUrl(state);
}

const handleSearchInput = debounce(() => {
  state = readFilterState(new FormData(filtersForm));
  update();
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
    (event.target instanceof HTMLSelectElement &&
      event.target.name === 'sort')
  ) {
    state = readFilterState(new FormData(filtersForm));
    update();
  }
});

filtersForm.addEventListener('submit', (event) => {
  event.preventDefault();
  state = readFilterState(new FormData(filtersForm));
  update();
});

filtersForm.addEventListener('reset', () => {
  state = { ...DEFAULT_STATE };
  update();
});

eventsList.addEventListener('click', (event) => {
  handleCatalogClick(event, eventsList, favoritesCounter);
});

update();