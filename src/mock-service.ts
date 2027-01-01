import { AVAILABILITY_DATA } from './availability-data.js';
import {
  filterByCategory,
  filterByQuery,
  findById,
  normalize,
} from './collection.js';
import { EVENTS } from './data.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import type { EventService } from './event-service.js';
import {
  isAvailabilityInfo,
  isEventItem,
  parseList,
  parseOne,
} from './parse.js';
import type { AvailabilityInfo } from './types/availability.js';
import type { EventItem, EventType } from './types/event.js';

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
};

function parseFiniteNumber(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') {
    return null;
  }

  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

export function readMockOptions(search: string): MockOptions {
  const params = new URLSearchParams(search);
  const rawDelay = parseFiniteNumber(params.get('delay'));
  const rawMinDelay = parseFiniteNumber(params.get('minDelay'));
  const rawMaxDelay = parseFiniteNumber(params.get('maxDelay'));
  const rawFailureRate = parseFiniteNumber(params.get('failureRate'));

  let minDelayMs = DEFAULT_MOCK_OPTIONS.minDelayMs;
  let maxDelayMs = DEFAULT_MOCK_OPTIONS.maxDelayMs;

  if (rawDelay !== null && rawDelay >= 0) {
    minDelayMs = rawDelay;
    maxDelayMs = rawDelay;
  } else if (
    rawMinDelay !== null &&
    rawMaxDelay !== null &&
    rawMinDelay >= 0 &&
    rawMaxDelay >= rawMinDelay
  ) {
    minDelayMs = rawMinDelay;
    maxDelayMs = rawMaxDelay;
  }

  const failureRate =
    rawFailureRate !== null && rawFailureRate >= 0 && rawFailureRate <= 1
      ? rawFailureRate
      : DEFAULT_MOCK_OPTIONS.failureRate;

  return {
    minDelayMs,
    maxDelayMs,
    failureRate,
    random: DEFAULT_MOCK_OPTIONS.random,
  };
}

export function extractCity(location: string): string {
  const commaIndex = location.indexOf(',');
  const city = commaIndex === -1 ? location : location.slice(0, commaIndex);
  return normalize(city);
}

function pickDelay(options: MockOptions): number {
  const min = Math.max(0, options.minDelayMs);
  const max = Math.max(min, options.maxDelayMs);
  if (min === max) {
    return min;
  }

  return Math.round(min + options.random() * (max - min));
}

async function simulateNetwork(
  options: MockOptions,
  signal?: AbortSignal,
): Promise<void> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError('Сервіс тимчасово недоступний');
  }
}

async function respond(
  body: unknown,
  options: MockOptions,
  signal?: AbortSignal,
): Promise<string> {
  await simulateNetwork(options, signal);
  return JSON.stringify(body);
}

export function createMockService(
  partialOptions: Partial<MockOptions> = {},
  events: readonly EventItem[] = EVENTS,
  availabilityList: readonly AvailabilityInfo[] = AVAILABILITY_DATA,
): EventService {
  const options: MockOptions = {
    ...DEFAULT_MOCK_OPTIONS,
    ...partialOptions,
  };

  return {
    async getEvents(signal?: AbortSignal): Promise<readonly EventItem[]> {
      return parseList(await respond(events, options, signal), isEventItem);
    },

    async getEvent(id: string, signal?: AbortSignal): Promise<EventItem> {
      await simulateNetwork(options, signal);
      const found = findById(events, id);
      if (found === undefined) {
        throw new NotFoundError(id);
      }

      return parseOne(JSON.stringify(found), isEventItem);
    },

    async getEventsByCategory(
      category: EventType,
      signal?: AbortSignal,
    ): Promise<readonly EventItem[]> {
      const matched = filterByCategory(events, category);
      return parseList(await respond(matched, options, signal), isEventItem);
    },

    async getEventsByLocation(
      location: string,
      signal?: AbortSignal,
    ): Promise<readonly EventItem[]> {
      const targetCity = extractCity(location);
      const matched = events.filter(
        (item) => extractCity(item.location) === targetCity,
      );
      return parseList(await respond(matched, options, signal), isEventItem);
    },

    async searchEvents(
      query: string,
      signal?: AbortSignal,
    ): Promise<readonly EventItem[]> {
      const matched = filterByQuery(events, query);
      return parseList(await respond(matched, options, signal), isEventItem);
    },

    async getAvailability(
      eventId: string,
      signal?: AbortSignal,
    ): Promise<AvailabilityInfo> {
      await simulateNetwork(options, signal);
      const found = findById(availabilityList, eventId);
      if (found === undefined) {
        throw new NotFoundError(eventId);
      }

      return parseOne(JSON.stringify(found), isAvailabilityInfo);
    },
  };
}