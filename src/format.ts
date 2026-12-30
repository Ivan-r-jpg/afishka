import type { Admission, EventType } from './types/event.js';

export interface PluralForms {
  one: string;
  few: string;
  many: string;
  other: string;
}

const priceFormatter = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

const pluralRules = new Intl.PluralRules('uk-UA');

export const EVENT_COUNT_FORMS: PluralForms = {
  one: 'подія',
  few: 'події',
  many: 'подій',
  other: 'події',
};

export function formatPrice(price: number): string {
  if (price === 0) {
    return 'Безкоштовно';
  }
  return priceFormatter.format(price);
}

export function formatAdmission(admission: Admission): string {
  switch (admission.admission) {
    case 'free':
      return 'Безкоштовно';
    case 'paid':
      return formatPrice(admission.price);
    default: {
      const exhaustive: never = admission;
      return exhaustive;
    }
  }
}

export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate));
}

export function pluralize(count: number, forms: PluralForms): string {
  const rule = pluralRules.select(count);
  switch (rule) {
    case 'one':
    case 'few':
    case 'many':
      return forms[rule];
    default:
      return forms.other;
  }
}

export function formatCategory(category: EventType): string {
  switch (category) {
    case 'concert':
      return 'Концерт';
    case 'lecture':
      return 'Лекція';
    case 'exhibition':
      return 'Виставка';
    case 'performance':
      return 'Вистава';
    case 'workshop':
      return 'Майстер-клас';
    case 'other':
      return 'Інше';
    default: {
      const exhaustive: never = category;
      return exhaustive;
    }
  }
}

export function buildDetailsUrl(
  id: number | string,
  baseUrl: string = window.location.href,
): string {
  const url = new URL('details.html', baseUrl);
  url.searchParams.set('id', String(id));
  return url.href;
}