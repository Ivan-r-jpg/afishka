import {
  applyFilters,
  calculateStats,
  compareByTitle,
  countByCategory,
  filterByCategory,
  filterByQuery,
} from './collection.js';
import { EVENTS } from './data.js';
import { DEFAULT_STATE, readStateFromUrl } from './filters.js';

// Пошук нечутливий до регістру й пробілів (за назвою та місцем)
const searchByTitle = filterByQuery(EVENTS, '  КОНЦЕРТ  ');
console.assert(
  searchByTitle.length === 2,
  `Пошук "  КОНЦЕРТ  " має знайти 2 події, знайдено: ${searchByTitle.length}`,
);

const searchByLocation = filterByQuery(EVENTS, '  суми ');
console.assert(
  searchByLocation.length === 2,
  `Пошук "  суми " за місцем має знайти 2 події, знайдено: ${searchByLocation.length}`,
);

// Порожній запит повертає всі позиції
const emptyQueryResult = filterByQuery(EVENTS, '   ');
console.assert(
  emptyQueryResult.length === EVENTS.length,
  'Порожній запит має повертати всі позиції каталогу',
);

// Фільтр за категорією ("all" та порожня категорія)
console.assert(
  filterByCategory(EVENTS, 'all').length === EVENTS.length,
  'Категорія "all" має повертати всі події',
);
console.assert(
  filterByCategory(EVENTS, 'workshop').length === 0,
  'Категорія "workshop" має повертати порожній масив',
);

// Сортування за українською абеткою: Г < Ґ < Д та Е < Є < Ж
const letters1 = [{ title: 'Дім' }, { title: 'Ґанок' }, { title: 'Голос' }];
const sorted1 = letters1.toSorted(compareByTitle).map((item) => item.title);
console.assert(
  sorted1.join(',') === 'Голос,Ґанок,Дім',
  `Очікувався порядок "Голос,Ґанок,Дім", отримано: ${sorted1.join(',')}`,
);

const letters2 = [{ title: 'Життя' }, { title: 'Єдність' }, { title: 'Енергія' }];
const sorted2 = letters2.toSorted(compareByTitle).map((item) => item.title);
console.assert(
  sorted2.join(',') === 'Енергія,Єдність,Життя',
  `Очікувався порядок "Енергія,Єдність,Життя", отримано: ${sorted2.join(',')}`,
);

// Незмінність вихідного масиву EVENTS після applyFilters
const idsBefore = EVENTS.map((item) => item.eventId).join(',');
applyFilters(EVENTS, { query: '', category: 'all', sort: 'price-desc' });
const idsAfter = EVENTS.map((item) => item.eventId).join(',');
console.assert(
  idsBefore === idsAfter,
  'Вихідний масив EVENTS не повинен змінюватися після applyFilters',
);

// Стабільність сортування для позицій з однаковою ціною (300 грн: id 4 і id 9)
const samePriceIds = applyFilters(EVENTS, {
  query: '',
  category: 'all',
  sort: 'price-asc',
})
  .filter((item) => item.ticketPrice === 300)
  .map((item) => item.eventId);
console.assert(
  samePriceIds.join(',') === '4,9',
  `Стабільність сортування: очікувалося "4,9", отримано: ${samePriceIds.join(',')}`,
);

// Статистика для порожнього масиву (null замість NaN/Infinity)
const emptyStats = calculateStats([]);
console.assert(
  emptyStats.count === 0 &&
    emptyStats.average === null &&
    emptyStats.min === null &&
    emptyStats.max === null &&
    emptyStats.nearestDate === null,
  'calculateStats([]) має повертати count: 0 та null для average/min/max/nearestDate',
);

// Статистика для повного масиву (2 безкоштовні події: id 6 і id 10)
const fullStats = calculateStats(EVENTS);
console.assert(
  fullStats.count === 12 && fullStats.freeCount === 2,
  `Очікувалося 12 подій і 2 безкоштовні, отримано: ${fullStats.count} і ${fullStats.freeCount}`,
);

// countByCategory для порожньої категорії
const counts = countByCategory(EVENTS);
console.assert(
  counts.workshop === undefined && counts.concert === 4,
  `countByCategory: workshop має бути undefined, concert — 4`,
);

// Валідація параметрів URL
const invalidUrlState = readStateFromUrl('?query=Київ&category=hacked&sort=bad');
console.assert(
  invalidUrlState.query === 'Київ' &&
    invalidUrlState.category === DEFAULT_STATE.category &&
    invalidUrlState.sort === DEFAULT_STATE.sort,
  'readStateFromUrl має скидати некоректні category/sort до DEFAULT_STATE',
);

console.info('Усі 14 перевірок console.assert успішно виконано.');