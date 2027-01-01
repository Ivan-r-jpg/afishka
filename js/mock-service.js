import { AVAILABILITY_DATA } from './availability-data.js';
import { filterByCategory, filterByQuery, findById, normalize, } from './collection.js';
import { EVENTS } from './data.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isAvailabilityInfo, isEventItem, parseList, parseOne, } from './parse.js';
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
};
function parseFiniteNumber(raw) {
    if (raw === null || raw.trim() === '') {
        return null;
    }
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
}
export function readMockOptions(search) {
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
    }
    else if (rawMinDelay !== null &&
        rawMaxDelay !== null &&
        rawMinDelay >= 0 &&
        rawMaxDelay >= rawMinDelay) {
        minDelayMs = rawMinDelay;
        maxDelayMs = rawMaxDelay;
    }
    const failureRate = rawFailureRate !== null && rawFailureRate >= 0 && rawFailureRate <= 1
        ? rawFailureRate
        : DEFAULT_MOCK_OPTIONS.failureRate;
    return {
        minDelayMs,
        maxDelayMs,
        failureRate,
        random: DEFAULT_MOCK_OPTIONS.random,
    };
}
export function extractCity(location) {
    const commaIndex = location.indexOf(',');
    const city = commaIndex === -1 ? location : location.slice(0, commaIndex);
    return normalize(city);
}
function pickDelay(options) {
    const min = Math.max(0, options.minDelayMs);
    const max = Math.max(min, options.maxDelayMs);
    if (min === max) {
        return min;
    }
    return Math.round(min + options.random() * (max - min));
}
async function simulateNetwork(options, signal) {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
}
async function respond(body, options, signal) {
    await simulateNetwork(options, signal);
    return JSON.stringify(body);
}
export function createMockService(partialOptions = {}, events = EVENTS, availabilityList = AVAILABILITY_DATA) {
    const options = {
        ...DEFAULT_MOCK_OPTIONS,
        ...partialOptions,
    };
    return {
        async getEvents(signal) {
            return parseList(await respond(events, options, signal), isEventItem);
        },
        async getEvent(id, signal) {
            await simulateNetwork(options, signal);
            const found = findById(events, id);
            if (found === undefined) {
                throw new NotFoundError(id);
            }
            return parseOne(JSON.stringify(found), isEventItem);
        },
        async getEventsByCategory(category, signal) {
            const matched = filterByCategory(events, category);
            return parseList(await respond(matched, options, signal), isEventItem);
        },
        async getEventsByLocation(location, signal) {
            const targetCity = extractCity(location);
            const matched = events.filter((item) => extractCity(item.location) === targetCity);
            return parseList(await respond(matched, options, signal), isEventItem);
        },
        async searchEvents(query, signal) {
            const matched = filterByQuery(events, query);
            return parseList(await respond(matched, options, signal), isEventItem);
        },
        async getAvailability(eventId, signal) {
            await simulateNetwork(options, signal);
            const found = findById(availabilityList, eventId);
            if (found === undefined) {
                throw new NotFoundError(eventId);
            }
            return parseOne(JSON.stringify(found), isAvailabilityInfo);
        },
    };
}
//# sourceMappingURL=mock-service.js.map