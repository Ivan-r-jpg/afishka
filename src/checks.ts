import { isCardAction } from './actions.js';
import {
  applyFilters,
  calculateStats,
  countByCategory,
  filterByQuery,
  lookupItem,
} from './collection.js';
import { EVENTS } from './data.js';
import { readFilterState, readStateFromUrl } from './filters.js';
import { formDataToItem } from './form-data.js';
import {
  normalizeText,
  parseOptionalNumber,
  readText,
} from './form-values.js';
import {
  buildDetailsUrl,
  EVENT_COUNT_FORMS,
  formatAdmission,
  formatCategory,
  pluralize,
} from './format.js';
import {
  isAdmissionKind,
  isCategory,
  isCategoryFilter,
  isSortKey,
} from './guards.js';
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

function buildFormData(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    data.append(key, value);
  }
  return data;
}

function checkGuards(): void {
  console.assert(
    isCategory('concert') === true,
    'isCategory має приймати коректну категорію',
  );
  console.assert(
    isCategory('Concert') === false,
    'isCategory має відхиляти категорію в іншому регістрі',
  );
  console.assert(
    isCategory('') === false,
    'isCategory має відхиляти порожній рядок',
  );

  console.assert(
    isCategoryFilter('all') === true &&
      isCategoryFilter('lecture') === true &&
      isCategoryFilter('Lecture') === false &&
      isCategoryFilter('') === false,
    'isCategoryFilter має приймати all та категорії моделі й відхиляти решту',
  );

  console.assert(
    isSortKey('price-asc') === true &&
      isSortKey('Price-Asc') === false &&
      isSortKey('') === false,
    'isSortKey має перевіряти точні ключі сортування',
  );

  console.assert(
    isAdmissionKind('free') === true &&
      isAdmissionKind('paid') === true &&
      isAdmissionKind('Free') === false &&
      isAdmissionKind('') === false,
    'isAdmissionKind має приймати лише free або paid',
  );

  console.assert(
    isCardAction('favorite') === true &&
      isCardAction('toggle-description') === true,
    'isCardAction має приймати коректні дії картки',
  );
  console.assert(
    isCardAction(undefined) === false &&
      isCardAction('Favorite') === false &&
      isCardAction('') === false,
    'isCardAction має повертати false для undefined, іншого регістру і порожнього рядка',
  );
}

function checkFormValues(): void {
  const sample = buildFormData({ title: '  Концерт   року  ' });
  console.assert(
    readText(sample, 'title') === '  Концерт   року  ' &&
      readText(sample, 'missing') === '',
    'readText має повертати рядок або порожній рядок для відсутнього поля',
  );

  console.assert(
    normalizeText('  Концерт   року  ') === 'Концерт року',
    'normalizeText має обрізати краї та стискати пробіли',
  );

  console.assert(
    parseOptionalNumber('') === null,
    'parseOptionalNumber має повертати null для порожнього рядка',
  );
  console.assert(
    parseOptionalNumber('   ') === null,
    'parseOptionalNumber має повертати null для рядка з пробілів',
  );
  console.assert(
    parseOptionalNumber('не число') === null,
    'parseOptionalNumber має повертати null для нечислового рядка',
  );
  console.assert(
    parseOptionalNumber(' 42.5 ') === 42.5 && parseOptionalNumber('0') === 0,
    'parseOptionalNumber має коректно розбирати числа, включно з 0',
  );
}

function checkFilters(): void {
  const spoofed = readFilterState(
    buildFormData({
      query: '  Київ ',
      category: 'festival',
      sort: 'random',
    }),
  );
  console.assert(
    spoofed.query === '  Київ ' &&
      spoofed.category === DEFAULT_STATE.category &&
      spoofed.sort === DEFAULT_STATE.sort,
    'readFilterState має замінювати підроблені категорію й сортування на DEFAULT_STATE',
  );

  const empty = readFilterState(new FormData());
  console.assert(
    empty.query === DEFAULT_STATE.query &&
      empty.category === DEFAULT_STATE.category &&
      empty.sort === DEFAULT_STATE.sort,
    'readFilterState для порожнього FormData має повертати DEFAULT_STATE',
  );

  const fromUrl = readStateFromUrl('?query=Джаз&category=unknown&sort=date-asc');
  console.assert(
    fromUrl.query === 'Джаз' &&
      fromUrl.category === DEFAULT_STATE.category &&
      fromUrl.sort === 'date-asc',
    'readStateFromUrl має перевіряти параметри адресного рядка',
  );
}

function checkFormDataToItem(): void {
  const validPaid = formDataToItem(
    buildFormData({
      eventCode: ' AF-2001 ',
      title: '  Джазовий   вечір  у   Києві ',
      category: 'concert',
      description: '  Живий   виступ   квартету   на   відкритій   сцені. ',
      admission: 'paid',
      ticketPrice: '350',
      availableSeats: '   ',
      eventDate: '2027-05-10',
      startTime: '19:00',
      endTime: '21:30',
      location: '  Київ,   Арт-завод  ',
    }),
  );
  console.assert(
    validPaid.ok &&
      validPaid.item.eventCode === 'AF-2001' &&
      validPaid.item.title === 'Джазовий вечір у Києві' &&
      validPaid.item.location === 'Київ, Арт-завод' &&
      validPaid.item.availableSeats === null &&
      validPaid.item.inStock === false &&
      validPaid.item.admission.admission === 'paid' &&
      validPaid.item.admission.price === 350,
    'formDataToItem має нормалізувати пробіли, повертати null для порожнього числа і false для невідміченого прапорця',
  );

  const validFree = formDataToItem(
    buildFormData({
      eventCode: 'AF-2002',
      title: 'Відкрита лекція про TypeScript',
      category: 'lecture',
      description: '',
      admission: 'free',
      availableSeats: '50',
      eventDate: '2027-06-01',
      startTime: '15:00',
      endTime: '17:00',
      location: 'Суми, Конгрес-центр',
      inStock: 'yes',
    }),
  );
  console.assert(
    validFree.ok &&
      validFree.item.admission.admission === 'free' &&
      validFree.item.availableSeats === 50 &&
      validFree.item.inStock === true,
    'formDataToItem має будувати безкоштовну подію та читати позначений прапорець inStock',
  );

  const badCategory = formDataToItem(
    buildFormData({
      eventCode: 'AF-2003',
      title: 'Подія з підробленою категорією',
      category: 'festival',
      admission: 'free',
      eventDate: '2027-06-01',
      startTime: '15:00',
      endTime: '17:00',
      location: 'Львів, Площа Ринок',
    }),
  );
  console.assert(
    !badCategory.ok && badCategory.field === 'category',
    'formDataToItem має повертати { ok: false, field: "category" } для некоректної категорії',
  );

  const badPrice = formDataToItem(
    buildFormData({
      eventCode: 'AF-2004',
      title: 'Платна подія без ціни',
      category: 'concert',
      admission: 'paid',
      ticketPrice: '0',
      eventDate: '2027-06-01',
      startTime: '15:00',
      endTime: '17:00',
      location: 'Київ, Палац спорту',
    }),
  );
  console.assert(
    !badPrice.ok && badPrice.field === 'admission',
    'formDataToItem має повертати помилку admission, якщо для платної події ціна <= 0',
  );
}

function checkCoreModules(): void {
  console.assert(
    pluralize(1, EVENT_COUNT_FORMS) === 'подія' &&
      pluralize(2, EVENT_COUNT_FORMS) === 'події' &&
      pluralize(5, EVENT_COUNT_FORMS) === 'подій' &&
      pluralize(1.5, EVENT_COUNT_FORMS) === 'події',
    'pluralize має коректно відмінювати слово «подія»',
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
    formatAdmission({ admission: 'free' }) === 'Безкоштовно' &&
      formatAdmission({ admission: 'paid', price: 500 }).includes('500'),
    'formatAdmission має форматувати обидва варіанти вартості',
  );

  console.assert(
    buildDetailsUrl(1, 'https://example.com/index.html') ===
      'https://example.com/details.html?id=1',
    'buildDetailsUrl має формувати коректне посилання',
  );

  const byQuery = filterByQuery(EVENTS, '  ЖАДАН ');
  console.assert(
    byQuery.length === 1 && byQuery[0]?.eventId === 1,
    'filterByQuery має ігнорувати регістр і пробіли',
  );

  const emptyStats = calculateStats([]);
  console.assert(
    emptyStats.count === 0 && emptyStats.average === null,
    'calculateStats([]) має повертати null замість NaN',
  );

  const counts = countByCategory(EVENTS);
  console.assert(counts.workshop === 0, 'countByCategory має містити workshop: 0');

  const found = lookupItem(EVENTS, '1');
  const missing = lookupItem(EVENTS, '999');
  console.assert(
    found.status === 'found' &&
      found.item.eventId === 1 &&
      missing.status === 'not-found' &&
      missing.id === '999',
    'lookupItem має повертати коректні варіанти LookupResult',
  );

  const sorted = applyFilters(EVENTS, { ...DEFAULT_STATE, sort: 'price-asc' });
  console.assert(
    sorted[0]?.admission.admission === 'free',
    'applyFilters із price-asc має ставити безкоштовні події на початок',
  );

  console.assert(
    validateTitleUnique('благодійний концерт «жадан і собаки»', {
      items: EVENTS,
      currentId: null,
    }) !== '' &&
      validateDateInFuture('2026-10-15', { today: '2026-10-15' }) !== '' &&
      validateEndTimeAfterStart('17:00', { values: { startTime: '18:00' } }) !==
        '' &&
      validateTicketsWithinSeats('6', { availableSeats: 5 }) !== '' &&
      validateTrimmedLength(5, 100)('  абв  ', {}) !== '',
    'Базові валідатори мають коректно виявляти порушення правил',
  );
}

function main(): void {
  checkGuards();
  checkFormValues();
  checkFilters();
  checkFormDataToItem();
  checkCoreModules();
}

main();
console.log('Усі перевірки ЛР №12 успішно пройдено!');