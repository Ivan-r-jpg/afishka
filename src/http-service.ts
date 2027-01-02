import { normalize } from './collection.js';
import {
  HttpError,
  NetworkError,
  NotFoundError,
  isAbortError,
  isTimeoutError,
} from './errors.js';
import type { EventService } from './event-service.js';
import {
  isAvailabilityInfo,
  isEventItem,
  parseList,
  parseOne,
} from './parse.js';
import type { AvailabilityInfo } from './types/availability.js';
import type { EventItem, EventType } from './types/event.js';

export type FetchFn = typeof fetch;

export function buildUrl(
  baseUrl: string,
  path: string,
  params: Record<string, string> = {},
): URL {
  const url = new URL(path, baseUrl);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }
  return url;
}

export function buildSearchParams(query: string): Record<string, string> {
  const needle = normalize(query);
  if (needle === '') {
    return {};
  }

  const where = {
    or: [
      { title: { contains: needle } },
      { location: { contains: needle } },
    ],
  };
  return { _where: JSON.stringify(where) };
}

function extractCityName(location: string): string {
  const commaIndex = location.indexOf(',');
  const city = commaIndex === -1 ? location : location.slice(0, commaIndex);
  return city.trim();
}

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  signal?: AbortSignal,
  cache?: RequestCache,
): Promise<string> {
  const init: RequestInit = {
    headers: { Accept: 'application/json' },
    signal,
  };
  if (cache !== undefined) {
    init.cache = cache;
  }

  try {
    const response = await fetchFn(url, init);
    if (!response.ok) {
      throw new HttpError(response.status, url.pathname);
    }
    return await response.text();
  } catch (error: unknown) {
    if (
      error instanceof HttpError ||
      isAbortError(error) ||
      isTimeoutError(error)
    ) {
      throw error;
    }
    throw new NetworkError({ cause: error });
  }
}

export function createHttpService(
  baseUrl: string,
  fetchFn: FetchFn = fetch,
): EventService {
  async function getList<T>(
    path: string,
    params: Record<string, string>,
    isItem: (value: unknown) => value is T,
    signal?: AbortSignal,
    cache?: RequestCache,
  ): Promise<T[]> {
    const url = buildUrl(baseUrl, path, params);
    const text = await requestText(fetchFn, url, signal, cache);
    return parseList(text, isItem);
  }

  return {
    getEvents(signal?: AbortSignal): Promise<readonly EventItem[]> {
      return getList('events', {}, isEventItem, signal);
    },

    async getEvent(id: string, signal?: AbortSignal): Promise<EventItem> {
      const url = buildUrl(baseUrl, `events/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await requestText(fetchFn, url, signal);
      } catch (error: unknown) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }

      return parseOne(text, isEventItem);
    },

    getEventsByCategory(
      category: EventType,
      signal?: AbortSignal,
    ): Promise<readonly EventItem[]> {
      return getList('events', { category }, isEventItem, signal);
    },

    getEventsByLocation(
      location: string,
      signal?: AbortSignal,
    ): Promise<readonly EventItem[]> {
      const city = extractCityName(location);
      if (city === '') {
        return Promise.resolve([]);
      }

      return getList(
        'events',
        { 'location:contains': city },
        isEventItem,
        signal,
      );
    },

    searchEvents(
      query: string,
      signal?: AbortSignal,
    ): Promise<readonly EventItem[]> {
      return getList('events', buildSearchParams(query), isEventItem, signal);
    },

    async getAvailability(
      eventId: string,
      signal?: AbortSignal,
    ): Promise<AvailabilityInfo> {
      const list = await getList(
        'availability',
        { eventId },
        isAvailabilityInfo,
        signal,
        'no-store',
      );
      const item = list[0];
      if (item === undefined) {
        throw new NotFoundError(eventId);
      }
      return item;
    },
  };
}