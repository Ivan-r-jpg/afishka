import type { CatalogStats } from './collection.js';
import { formatCategory, formatDate, formatPrice } from './format.js';
import { EVENT_TYPES } from './types/event.js';
import type { EventType } from './types/event.js';

function createStatItem(label: string, value: string): HTMLDivElement {
  const item = document.createElement('div');
  item.className = 'stats-panel__item';

  const dt = document.createElement('dt');
  dt.className = 'stats-panel__label';
  dt.textContent = label;

  const dd = document.createElement('dd');
  dd.className = 'stats-panel__value';
  dd.textContent = value;

  item.append(dt, dd);
  return item;
}

function formatCategoryCounts(
  categoryCounts: Readonly<Record<EventType, number>>,
): string {
  return EVENT_TYPES.map(
    (category) => `${formatCategory(category)}: ${categoryCounts[category]}`,
  ).join(', ');
}

export function renderStats(
  stats: CatalogStats,
  categoryCounts: Readonly<Record<EventType, number>>,
  container: HTMLDListElement,
): void {
  const items = [
    createStatItem('Знайдено подій', String(stats.count)),
    createStatItem(
      'Середня ціна',
      stats.average === null ? '—' : formatPrice(stats.average),
    ),
    createStatItem(
      'Мін. / Макс. ціна',
      stats.min === null || stats.max === null
        ? '—'
        : `${formatPrice(stats.min)} / ${formatPrice(stats.max)}`,
    ),
    createStatItem(
      'Найближча подія',
      stats.nearestDate === null ? '—' : formatDate(stats.nearestDate),
    ),
    createStatItem('Безкоштовних', String(stats.freeCount)),
    createStatItem('Квитки у продажу', String(stats.inStock)),
    createStatItem('За типами', formatCategoryCounts(categoryCounts)),
  ];

  container.replaceChildren(...items);
}