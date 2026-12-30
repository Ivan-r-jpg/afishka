export const DEFAULT_STATE = {
    query: '',
    category: 'all',
    sort: 'title-asc',
};
const VALID_CATEGORIES = new Set([
    'all',
    'concert',
    'lecture',
    'exhibition',
    'performance',
    'workshop',
    'other',
]);
const VALID_SORTS = new Set([
    'title-asc',
    'price-asc',
    'price-desc',
    'date-asc',
    'date-desc',
]);
export function readFilterState(form) {
    const data = new FormData(form);
    return {
        query: String(data.get('query') ?? DEFAULT_STATE.query),
        category: String(data.get('category') ?? DEFAULT_STATE.category),
        sort: String(data.get('sort') ?? DEFAULT_STATE.sort),
    };
}
export function readStateFromUrl(search = window.location.search) {
    const params = new URLSearchParams(search);
    const rawQuery = params.get('query');
    const rawCategory = params.get('category');
    const rawSort = params.get('sort');
    return {
        query: rawQuery !== null ? rawQuery : DEFAULT_STATE.query,
        category: VALID_CATEGORIES.has(rawCategory)
            ? rawCategory
            : DEFAULT_STATE.category,
        sort: VALID_SORTS.has(rawSort) ? rawSort : DEFAULT_STATE.sort,
    };
}
export function applyStateToForm(form, state) {
    const queryInput = form.elements.namedItem('query');
    if (queryInput) {
        queryInput.value = state.query;
    }
    const categoryInputs = form.querySelectorAll('input[name="category"]');
    for (const input of categoryInputs) {
        input.checked = input.value === state.category;
    }
    const sortSelect = form.elements.namedItem('sort');
    if (sortSelect) {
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