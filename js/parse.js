import { ServiceError } from './errors.js';
import { isCategory } from './guards.js';
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function isEventId(value) {
    return ((typeof value === 'number' && Number.isFinite(value)) ||
        (typeof value === 'string' && value.trim() !== ''));
}
function isOptionalNonNegativeNumber(value) {
    return (value === null ||
        (typeof value === 'number' && Number.isFinite(value) && value >= 0));
}
export function isAdmission(value) {
    if (!isRecord(value)) {
        return false;
    }
    if (value.admission === 'free') {
        return true;
    }
    if (value.admission === 'paid') {
        return (typeof value.price === 'number' &&
            Number.isFinite(value.price) &&
            value.price > 0);
    }
    return false;
}
export function isScheduleItem(value) {
    if (!isRecord(value)) {
        return false;
    }
    return (typeof value.time === 'string' &&
        typeof value.part === 'string' &&
        typeof value.place === 'string');
}
export function isEventItem(value) {
    if (!isRecord(value)) {
        return false;
    }
    if (!Array.isArray(value.schedule)) {
        return false;
    }
    const schedule = value.schedule;
    return (isEventId(value.eventId) &&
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
        schedule.every(isScheduleItem));
}
export function isAvailabilityInfo(value) {
    if (!isRecord(value)) {
        return false;
    }
    return (isEventId(value.eventId) &&
        isOptionalNonNegativeNumber(value.availableSeats) &&
        isOptionalNonNegativeNumber(value.totalSeats) &&
        typeof value.updatedAt === 'string');
}
function parseJson(json) {
    try {
        return JSON.parse(json);
    }
    catch (error) {
        throw new ServiceError('Некоректний формат JSON у відповіді сервісу', {
            cause: error,
        });
    }
}
export function parseList(json, isItem) {
    const data = parseJson(json);
    if (!Array.isArray(data)) {
        return [];
    }
    const values = data;
    return values.filter(isItem);
}
export function parseOne(json, isItem) {
    const data = parseJson(json);
    if (!isItem(data)) {
        throw new ServiceError('Сервіс повернув некоректний формат даних');
    }
    return data;
}
//# sourceMappingURL=parse.js.map