import { ServiceError } from './errors.js';
import { isCategory } from './guards.js';
import type { AvailabilityInfo } from './types/availability.js';
import type { Admission, EventItem, ScheduleItem } from './types/event.js';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEventId(value: unknown): value is number | string {
  return (
    (typeof value === 'number' && Number.isFinite(value)) ||
    (typeof value === 'string' && value.trim() !== '')
  );
}

function isOptionalNonNegativeNumber(value: unknown): value is number | null {
  return (
    value === null ||
    (typeof value === 'number' && Number.isFinite(value) && value >= 0)
  );
}

export function isAdmission(value: unknown): value is Admission {
  if (!isRecord(value)) {
    return false;
  }

  if (value.admission === 'free') {
    return true;
  }

  if (value.admission === 'paid') {
    return (
      typeof value.price === 'number' &&
      Number.isFinite(value.price) &&
      value.price > 0
    );
  }

  return false;
}

export function isScheduleItem(value: unknown): value is ScheduleItem {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.time === 'string' &&
    typeof value.part === 'string' &&
    typeof value.place === 'string'
  );
}

export function isEventItem(value: unknown): value is EventItem {
  if (!isRecord(value)) {
    return false;
  }

  if (!Array.isArray(value.schedule)) {
    return false;
  }

  const schedule: readonly unknown[] = value.schedule;

  return (
    isEventId(value.eventId) &&
    typeof value.eventCode === 'string' &&
    typeof value.title === 'string' &&
    typeof value.category === 'string' &&
    isCategory(value.category) &&
    typeof value.poster === 'string' &&
    typeof value.imageAlt === 'string' &&
    typeof value.description === 'string' &&
    isAdmission(value.admission) &&
    isOptionalNonNegativeNumber(value.availableSeats) &&
    typeof value.eventDate === 'string' &&
    typeof value.startTime === 'string' &&
    typeof value.endTime === 'string' &&
    typeof value.location === 'string' &&
    typeof value.inStock === 'boolean' &&
    schedule.every(isScheduleItem)
  );
}

export function isAvailabilityInfo(value: unknown): value is AvailabilityInfo {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isEventId(value.eventId) &&
    isOptionalNonNegativeNumber(value.availableSeats) &&
    isOptionalNonNegativeNumber(value.totalSeats) &&
    typeof value.updatedAt === 'string'
  );
}

function parseJson(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch (error) {
    throw new ServiceError('Некоректний формат JSON у відповіді сервісу', {
      cause: error,
    });
  }
}

export function parseList<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): T[] {
  const data = parseJson(json);
  if (!Array.isArray(data)) {
    return [];
  }

  const values: readonly unknown[] = data;
  return values.filter(isItem);
}

export function parseOne<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): T {
  const data = parseJson(json);
  if (!isItem(data)) {
    throw new ServiceError('Сервіс повернув некоректний формат даних');
  }

  return data;
}