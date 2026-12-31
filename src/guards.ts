import { EVENT_TYPES } from './types/event.js';
import type { Admission, EventType } from './types/event.js';
import { SORT_KEYS } from './types/filter-state.js';
import type { FilterState, SortKey } from './types/filter-state.js';

export function isCategory(value: string): value is EventType {
  return EVENT_TYPES.some((type) => type === value);
}

export function isCategoryFilter(
  value: string,
): value is FilterState['category'] {
  return value === 'all' || isCategory(value);
}

export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((key) => key === value);
}

export function isAdmissionKind(
  value: string,
): value is Admission['admission'] {
  return value === 'free' || value === 'paid';
}