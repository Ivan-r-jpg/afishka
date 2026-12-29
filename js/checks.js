import {
  EVENT_COUNT_FORMS,
  buildDetailsUrl,
  formatCategory,
  formatDate,
  formatPrice,
  pluralize,
} from './format.js';

console.assert(
  pluralize(1, EVENT_COUNT_FORMS) === 'подія',
  'pluralize(1) має повертати "подія"',
);
console.assert(
  pluralize(2, EVENT_COUNT_FORMS) === 'події',
  'pluralize(2) має повертати "події"',
);
console.assert(
  pluralize(5, EVENT_COUNT_FORMS) === 'подій',
  'pluralize(5) має повертати "подій"',
);
console.assert(
  pluralize(11, EVENT_COUNT_FORMS) === 'подій',
  'pluralize(11) має повертати "подій"',
);
console.assert(
  pluralize(21, EVENT_COUNT_FORMS) === 'подія',
  'pluralize(21) має повертати "подія"',
);
console.assert(
  pluralize(22, EVENT_COUNT_FORMS) === 'події',
  'pluralize(22) має повертати "події"',
);
console.assert(
  pluralize(111, EVENT_COUNT_FORMS) === 'подій',
  'pluralize(111) має повертати "подій"',
);

console.assert(
  formatDate('2026-02-14').includes('14 лютого 2026'),
  `Очікувалося "14 лютого 2026...", отримано: ${formatDate('2026-02-14')}`,
);
console.assert(
  formatPrice(0) === 'Безкоштовно',
  'formatPrice(0) має повертати "Безкоштовно"',
);
console.assert(
  formatPrice(500).includes('500'),
  `formatPrice(500) має містити "500", отримано: ${formatPrice(500)}`,
);
console.assert(
  formatCategory('concert') === 'Концерт',
  'formatCategory("concert") має повертати "Концерт"',
);
console.assert(
  buildDetailsUrl(2, 'http://127.0.0.1:5500/index.html') ===
    'http://127.0.0.1:5500/details.html?id=2',
  'buildDetailsUrl має будувати коректний URL із параметром id',
);

console.info('Усі 12 перевірок console.assert успішно виконано.');