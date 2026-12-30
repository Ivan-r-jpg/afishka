import type { EventType } from './event.js';

export const SORT_KEYS = [
  'title-asc',
  'date-asc',
  'date-desc',
  'price-asc',
  'price-desc',
] as const;

export type SortKey = (typeof SORT_KEYS)[number];

export interface FilterState {
  query: string;
  category: EventType | 'all';
  sort: SortKey;
}

export const DEFAULT_STATE: FilterState = {
  query: '',
  category: 'all',
  sort: 'title-asc',
};