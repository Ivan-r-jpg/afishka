import { EVENT_TYPES } from './types/event.js';
import { SORT_KEYS } from './types/filter-state.js';
export function isCategory(value) {
    return EVENT_TYPES.some((type) => type === value);
}
export function isCategoryFilter(value) {
    return value === 'all' || isCategory(value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((key) => key === value);
}
export function isAdmissionKind(value) {
    return value === 'free' || value === 'paid';
}
//# sourceMappingURL=guards.js.map