import { isFormField } from './form-fields.js';
import { clearFieldError, showErrorByFieldName } from './form-validation.js';
import {
  normalizeText,
  parseOptionalNumber,
  readText,
} from './form-values.js';
import { isAdmissionKind, isCategory } from './guards.js';
import type { Admission, EventItem, NewEventItem } from './types/event.js';

const DEFAULT_POSTER = 'images/event1-L.png';

export type ParseResult =
  | { ok: true; item: EventItem }
  | { ok: false; field: keyof NewEventItem };

function resolveEventId(
  rawId: string,
  existingItem: EventItem | null,
): number | string {
  const trimmed = rawId.trim();
  if (trimmed !== '') {
    const asNumber = Number(trimmed);
    return Number.isNaN(asNumber) ? trimmed : asNumber;
  }
  if (existingItem !== null) {
    return existingItem.eventId;
  }
  return crypto.randomUUID();
}

function parseAdmission(data: FormData): Admission | null {
  const kind = readText(data, 'admission');
  if (!isAdmissionKind(kind)) {
    return null;
  }

  if (kind === 'free') {
    return { admission: 'free' };
  }

  const price = parseOptionalNumber(readText(data, 'ticketPrice'));
  if (price === null || price <= 0) {
    return null;
  }

  return { admission: 'paid', price };
}

export function formDataToItem(
  data: FormData,
  existingItem: EventItem | null = null,
): ParseResult {
  const category = normalizeText(readText(data, 'category'));
  if (!isCategory(category)) {
    return { ok: false, field: 'category' };
  }

  const admission = parseAdmission(data);
  if (admission === null) {
    return { ok: false, field: 'admission' };
  }

  const rawSeats = readText(data, 'availableSeats');
  const availableSeats = parseOptionalNumber(rawSeats);
  if (rawSeats.trim() !== '' && availableSeats === null) {
    return { ok: false, field: 'availableSeats' };
  }

  const title = normalizeText(readText(data, 'title'));
  const rawPoster = data.get('poster');
  const poster =
    rawPoster instanceof File && rawPoster.size > 0
      ? URL.createObjectURL(rawPoster)
      : (existingItem?.poster ?? DEFAULT_POSTER);

  const newItem: NewEventItem = {
    eventCode: normalizeText(readText(data, 'eventCode')),
    title,
    category,
    poster,
    imageAlt: existingItem?.imageAlt ?? title,
    description: normalizeText(readText(data, 'description')),
    admission,
    availableSeats,
    eventDate: normalizeText(readText(data, 'eventDate')),
    startTime: normalizeText(readText(data, 'startTime')),
    endTime: normalizeText(readText(data, 'endTime')),
    location: normalizeText(readText(data, 'location')),
    inStock: data.has('inStock'),
    schedule: existingItem?.schedule ?? [],
  };

  return {
    ok: true,
    item: {
      eventId: resolveEventId(readText(data, 'eventId'), existingItem),
      ...newItem,
    },
  };
}

function setFieldValue(
  form: HTMLFormElement,
  name: string,
  value: string | boolean,
): void {
  const field = form.elements.namedItem(name);
  if (field === null) {
    return;
  }

  if (field instanceof RadioNodeList) {
    field.value = typeof value === 'boolean' ? '' : value;
    return;
  }

  if (!isFormField(field)) {
    return;
  }

  if (field instanceof HTMLInputElement) {
    if (field.type === 'file') {
      return;
    }
    if (field.type === 'checkbox') {
      field.checked = Boolean(value);
      return;
    }
  }

  field.value = typeof value === 'boolean' ? '' : value;
}

export function syncAdmissionField(form: HTMLFormElement): void {
  const admissionControl = form.elements.namedItem('admission');
  const priceControl = form.elements.namedItem('ticketPrice');
  if (
    !(admissionControl instanceof RadioNodeList) ||
    !(priceControl instanceof HTMLInputElement)
  ) {
    return;
  }

  const isFree = admissionControl.value === 'free';
  priceControl.disabled = isFree;
  priceControl.required = !isFree;

  if (isFree) {
    priceControl.value = '';
    priceControl.setCustomValidity('');
    clearFieldError(priceControl);
  }
}

export function fillForm(form: HTMLFormElement, item: EventItem): void {
  setFieldValue(form, 'eventId', String(item.eventId));
  setFieldValue(form, 'eventCode', item.eventCode);
  setFieldValue(form, 'title', item.title);
  setFieldValue(form, 'category', item.category);
  setFieldValue(form, 'description', item.description);
  setFieldValue(form, 'admission', item.admission.admission);
  setFieldValue(
    form,
    'ticketPrice',
    item.admission.admission === 'paid' ? String(item.admission.price) : '',
  );
  setFieldValue(
    form,
    'availableSeats',
    item.availableSeats === null ? '' : String(item.availableSeats),
  );
  setFieldValue(form, 'eventDate', item.eventDate);
  setFieldValue(form, 'startTime', item.startTime);
  setFieldValue(form, 'endTime', item.endTime);
  setFieldValue(form, 'location', item.location);
  setFieldValue(form, 'inStock', item.inStock);

  syncAdmissionField(form);
}

export function showParseError(
  form: HTMLFormElement,
  field: keyof NewEventItem,
  data: FormData,
): void {
  if (field === 'category') {
    showErrorByFieldName(
      form,
      'category',
      'Оберіть коректну категорію зі списку',
    );
    return;
  }

  if (field === 'admission') {
    if (readText(data, 'admission') === 'paid') {
      showErrorByFieldName(
        form,
        'ticketPrice',
        'Введіть коректну ціну квитка більше 0',
      );
    } else {
      showErrorByFieldName(form, 'admission', 'Оберіть коректний тип входу');
    }
    return;
  }

  if (field === 'availableSeats') {
    showErrorByFieldName(
      form,
      'availableSeats',
      'Введіть коректну кількість вільних місць',
    );
    return;
  }

  showErrorByFieldName(form, field, 'Перевірте коректність значення');
}