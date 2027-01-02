import { normalize } from './collection.js';
import { HttpError, NetworkError, NotFoundError, isAbortError, isTimeoutError, } from './errors.js';
import { isAvailabilityInfo, isEventItem, parseList, parseOne, } from './parse.js';
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
export function buildSearchParams(query) {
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
function extractCityName(location) {
    const commaIndex = location.indexOf(',');
    const city = commaIndex === -1 ? location : location.slice(0, commaIndex);
    return city.trim();
}
export async function requestText(fetchFn, url, signal, cache) {
    const init = {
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
    }
    catch (error) {
        if (error instanceof HttpError ||
            isAbortError(error) ||
            isTimeoutError(error)) {
            throw error;
        }
        throw new NetworkError({ cause: error });
    }
}
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal, cache) {
        const url = buildUrl(baseUrl, path, params);
        const text = await requestText(fetchFn, url, signal, cache);
        return parseList(text, isItem);
    }
    return {
        getEvents(signal) {
            return getList('events', {}, isEventItem, signal);
        },
        async getEvent(id, signal) {
            const url = buildUrl(baseUrl, `events/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, signal);
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
            return parseOne(text, isEventItem);
        },
        getEventsByCategory(category, signal) {
            return getList('events', { category }, isEventItem, signal);
        },
        getEventsByLocation(location, signal) {
            const city = extractCityName(location);
            if (city === '') {
                return Promise.resolve([]);
            }
            return getList('events', { 'location:contains': city }, isEventItem, signal);
        },
        searchEvents(query, signal) {
            return getList('events', buildSearchParams(query), isEventItem, signal);
        },
        async getAvailability(eventId, signal) {
            const list = await getList('availability', { eventId }, isAvailabilityInfo, signal, 'no-store');
            const item = list[0];
            if (item === undefined) {
                throw new NotFoundError(eventId);
            }
            return item;
        },
    };
}
//# sourceMappingURL=http-service.js.map