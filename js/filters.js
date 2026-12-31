import { readText } from './form-values.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { DEFAULT_STATE } from './types/filter-state.js';
export function readFilterState(data) {
    const category = readText(data, 'category');
    const sort = readText(data, 'sort');
    return {
        query: readText(data, 'query'),
        category: isCategoryFilter(category)
            ? category
            : DEFAULT_STATE.category,
        sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
    };
}
export function readStateFromUrl(search = window.location.search) {
    const params = new URLSearchParams(search);
    const rawQuery = params.get('query');
    const rawCategory = params.get('category') ?? '';
    const rawSort = params.get('sort') ?? '';
    return {
        query: rawQuery !== null ? rawQuery : DEFAULT_STATE.query,
        category: isCategoryFilter(rawCategory)
            ? rawCategory
            : DEFAULT_STATE.category,
        sort: isSortKey(rawSort) ? rawSort : DEFAULT_STATE.sort,
    };
}
export function applyStateToForm(form, state) {
    const queryInput = form.elements.namedItem('query');
    if (queryInput instanceof HTMLInputElement) {
        queryInput.value = state.query;
    }
    const categoryInputs = form.querySelectorAll('input[name="category"]');
    for (const input of categoryInputs) {
        if (input instanceof HTMLInputElement) {
            input.checked = input.value === state.category;
        }
    }
    const sortSelect = form.elements.namedItem('sort');
    if (sortSelect instanceof HTMLSelectElement) {
        sortSelect.value = state.sort;
    }
}
export function syncStateToUrl(state) {
    const url = new URL(window.location.href);
    const params = url.searchParams;
    if (state.query.trim() !== '') {
        params.set('query', state.query);
    }
    else {
        params.delete('query');
    }
    if (state.category !== DEFAULT_STATE.category) {
        params.set('category', state.category);
    }
    else {
        params.delete('category');
    }
    if (state.sort !== DEFAULT_STATE.sort) {
        params.set('sort', state.sort);
    }
    else {
        params.delete('sort');
    }
    window.history.replaceState(null, '', url);
}
//# sourceMappingURL=filters.js.map