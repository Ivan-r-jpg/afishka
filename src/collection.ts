import type { EventItem, EventType } from './types/event.js';
import type { FilterState, SortKey } from './types/filter-state.js';

export type Comparator<T> = (a: T, b: T) => number;

export interface CatalogStats {
  count: number;
  average: number | null;
  min: number | null;
  max: number | null;
  inStock: number;
  freeCount: number;
  nearestDate: string | null;
}

export type LookupResult =
  | { status: 'found'; item: EventItem }
  | { status: 'not-found'; id: string | null };

interface StatsAccumulator {
  count: number;
  total: number;
  min: number;
  max: number;
  inStock: number;
  freeCount: number;
  nearestDate: string | null;
}

const collator = new Intl.Collator('uk-UA');

function getAdmissionPrice(item: EventItem): number {
  return item.admission.admission === 'free' ? 0 : item.admission.price;
}

export function normalize(text: string): string {
  return String(text).trim().toLocaleLowerCase('uk-UA');
}

export function matchesQuery(item: EventItem, query: string): boolean {
  const needle = normalize(query);
  if (needle === '') {
    return true;
  }

  return (
    normalize(item.title).includes(needle) ||
    normalize(item.location).includes(needle)
  );
}

export function filterByQuery(
  items: readonly EventItem[],
  query: string,
): EventItem[] {
  const needle = normalize(query);
  if (needle === '') {
    return [...items];
  }

  return items.filter((item) => matchesQuery(item, needle));
}

export function filterByCategory(
  items: readonly EventItem[],
  category: FilterState['category'],
): EventItem[] {
  if (category === 'all') {
    return [...items];
  }

  return items.filter((item) => item.category === category);
}

export function compareByTitle(a: EventItem, b: EventItem): number {
  return collator.compare(a.title, b.title);
}

export function compareByPriceAsc(a: EventItem, b: EventItem): number {
  return getAdmissionPrice(a) - getAdmissionPrice(b);
}

export function compareByPriceDesc(a: EventItem, b: EventItem): number {
  return getAdmissionPrice(b) - getAdmissionPrice(a);
}

export function compareByDateAsc(a: EventItem, b: EventItem): number {
  return a.eventDate.localeCompare(b.eventDate);
}

export function compareByDateDesc(a: EventItem, b: EventItem): number {
  return b.eventDate.localeCompare(a.eventDate);
}

const COMPARATORS = {
  'title-asc': compareByTitle,
  'price-asc': compareByPriceAsc,
  'price-desc': compareByPriceDesc,
  'date-asc': compareByDateAsc,
  'date-desc': compareByDateDesc,
} satisfies Record<SortKey, Comparator<EventItem>>;

export function getComparator(sortKey: SortKey): Comparator<EventItem> {
  return COMPARATORS[sortKey];
}

export function applyFilters(
  items: readonly EventItem[],
  state: FilterState,
): EventItem[] {
  const filtered = filterByCategory(
    filterByQuery(items, state.query),
    state.category,
  );
  return filtered.toSorted(getComparator(state.sort));
}

export function calculateStats(items: readonly EventItem[]): CatalogStats {
  const initial: StatsAccumulator = {
    count: 0,
    total: 0,
    min: Infinity,
    max: -Infinity,
    inStock: 0,
    freeCount: 0,
    nearestDate: null,
  };

  const acc = items.reduce<StatsAccumulator>((result, item) => {
    const isFree = item.admission.admission === 'free';
    const price = getAdmissionPrice(item);
    const isEarlier =
      result.nearestDate === null || item.eventDate < result.nearestDate;

    return {
      count: result.count + 1,
      total: result.total + price,
      min: Math.min(result.min, price),
      max: Math.max(result.max, price),
      inStock: result.inStock + (item.inStock ? 1 : 0),
      freeCount: result.freeCount + (isFree ? 1 : 0),
      nearestDate: isEarlier ? item.eventDate : result.nearestDate,
    };
  }, initial);

  return {
    count: acc.count,
    average: acc.count === 0 ? null : acc.total / acc.count,
    min: acc.count === 0 ? null : acc.min,
    max: acc.count === 0 ? null : acc.max,
    inStock: acc.inStock,
    freeCount: acc.freeCount,
    nearestDate: acc.nearestDate,
  };
}

function createEmptyCounts(): Record<EventType, number> {
  return {
    concert: 0,
    lecture: 0,
    exhibition: 0,
    performance: 0,
    workshop: 0,
    other: 0,
  };
}

export function countByCategory(
  items: readonly EventItem[],
): Record<EventType, number> {
  const counts = createEmptyCounts();
  for (const item of items) {
    counts[item.category] += 1;
  }
  return counts;
}

export function findById<T extends { readonly eventId: number | string }>(
  items: readonly T[],
  id: string,
): T | undefined {
  return items.find((item) => String(item.eventId) === id);
}

export function lookupItem(
  items: readonly EventItem[],
  id: string | null,
): LookupResult {
  const item = id === null ? undefined : findById(items, id);
  return item === undefined
    ? { status: 'not-found', id }
    : { status: 'found', item };
}