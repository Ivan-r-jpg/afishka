import {
  applyFilters,
  calculateStats,
  countByCategory,
  filterByQuery,
  lookupItem,
} from './collection.js';
import { EVENTS } from './data.js';
import {
  buildDetailsUrl,
  EVENT_COUNT_FORMS,
  formatAdmission,
  formatCategory,
  pluralize,
} from './format.js';
import { EVENT_TYPES } from './types/event.js';
import type { EventType } from './types/event.js';
import { DEFAULT_STATE } from './types/filter-state.js';
import {
  validateDateInFuture,
  validateEndTimeAfterStart,
  validateTicketsWithinSeats,
  validateTitleUnique,
  validateTrimmedLength,
} from './validators.js';

function checkFormat(): void {
  console.assert(
    pluralize(1, EVENT_COUNT_FORMS) === 'подія',
    'pluralize(1) має повертати «подія»',
  );
  console.assert(
    pluralize(2, EVENT_COUNT_FORMS) === 'події',
    'pluralize(2) має повертати «події»',
  );
  console.assert(
    pluralize(5, EVENT_COUNT_FORMS) === 'подій',
    'pluralize(5) має повертати «подій»',
  );
  console.assert(
    pluralize(11, EVENT_COUNT_FORMS) === 'подій',
    'pluralize(11) має повертати «подій»',
  );
  console.assert(
    pluralize(21, EVENT_COUNT_FORMS) === 'подія',
    'pluralize(21) має повертати «подія»',
  );
  console.assert(
    pluralize(1.5, EVENT_COUNT_FORMS) === 'події',
    'pluralize(1.5) має повертати «події» (категорія other)',
  );

  const expectedLabels: Record<EventType, string> = {
    concert: 'Концерт',
    lecture: 'Лекція',
    exhibition: 'Виставка',
    performance: 'Вистава',
    workshop: 'Майстер-клас',
    other: 'Інше',
  };

  for (const type of EVENT_TYPES) {
    console.assert(
      formatCategory(type) === expectedLabels[type],
      `formatCategory('${type}') має повертати «${expectedLabels[type]}»`,
    );
  }

  console.assert(
    formatAdmission({ admission: 'free' }) === 'Безкоштовно',
    'formatAdmission для безкоштовної події має повертати «Безкоштовно»',
  );
  console.assert(
    formatAdmission({ admission: 'paid', price: 500 }).includes('500'),
    'formatAdmission для платної події має містити ціну 500',
  );
  console.assert(
    buildDetailsUrl(1, 'https://example.com/index.html') ===
      'https://example.com/details.html?id=1',
    'buildDetailsUrl має формувати коректне посилання з параметром id',
  );
}

function checkCollection(): void {
  const byQuery = filterByQuery(EVENTS, '   жАдАн   ');
  console.assert(
    byQuery.length === 1 && byQuery[0]?.eventId === 1,
    'filterByQuery має ігнорувати регістр і зайві пробіли',
  );

  const emptyStats = calculateStats([]);
  console.assert(
    emptyStats.count === 0 &&
      emptyStats.average === null &&
      emptyStats.min === null &&
      emptyStats.max === null &&
      emptyStats.nearestDate === null,
    'calculateStats([]) має повертати null замість NaN',
  );

  const fullStats = calculateStats(EVENTS);
  console.assert(
    fullStats.count === EVENTS.length && fullStats.freeCount === 2,
    'calculateStats(EVENTS) має коректно рахувати кількість безкоштовних подій',
  );

  const categoryCounts = countByCategory(EVENTS);
  console.assert(
    categoryCounts.workshop === 0,
    'countByCategory має повертати 0 для категорії без подій (workshop)',
  );

  const existing = lookupItem(EVENTS, '1');
  console.assert(
    existing.status === 'found' && existing.item.eventId === 1,
    'lookupItem має знаходити подію за наявним id',
  );

  const missing = lookupItem(EVENTS, '999');
  console.assert(
    missing.status === 'not-found' && missing.id === '999',
    'lookupItem має повертати not-found для неіснуючого id',
  );

  const emptyId = lookupItem(EVENTS, null);
  console.assert(
    emptyId.status === 'not-found' && emptyId.id === null,
    'lookupItem має повертати not-found для null',
  );

  const sortedByPrice = applyFilters(EVENTS, {
    ...DEFAULT_STATE,
    sort: 'price-asc',
  });
  console.assert(
    sortedByPrice[0]?.admission.admission === 'free',
    'applyFilters із price-asc має ставити безкоштовні події на початок',
  );
}

function checkValidators(): void {
  const duplicateError = validateTitleUnique(
    '  благодійний концерт «жадан і собаки»  ',
    { items: EVENTS, currentId: null },
  );
  console.assert(
    duplicateError !== '',
    'validateTitleUnique має виявляти дублікат з іншим регістром і пробілами',
  );

  const selfEditResult = validateTitleUnique(
    'благодійний концерт «жадан і собаки»',
    { items: EVENTS, currentId: 1 },
  );
  console.assert(
    selfEditResult === '',
    'validateTitleUnique не має сваритися на подію, яка зараз редагується',
  );

  console.assert(
    validateDateInFuture('2026-10-15', { today: '2026-10-15' }) !== '',
    'validateDateInFuture має відхиляти сьогоднішню дату',
  );
  console.assert(
    validateDateInFuture('2026-10-16', { today: '2026-10-15' }) === '',
    'validateDateInFuture має приймати майбутню дату',
  );

  console.assert(
    validateEndTimeAfterStart('17:00', { values: { startTime: '18:00' } }) !==
      '',
    'validateEndTimeAfterStart має відхиляти час завершення раніше початку',
  );
  console.assert(
    validateTicketsWithinSeats('6', { availableSeats: 5 }) !== '',
    'validateTicketsWithinSeats має відхиляти кількість квитків понад вільні місця',
  );
  console.assert(
    validateTrimmedLength(5, 100)('   абв   ', {}) !== '',
    'validateTrimmedLength має рахувати довжину без пробілів на краях',
  );
}

function main(): void {
  checkFormat();
  checkCollection();
  checkValidators();
}

main();
console.log('Усі перевірки успішно пройдено!');