const collator = new Intl.Collator('uk-UA');
function getPrice(item) {
    return item.admission.admission === 'free' ? 0 : item.admission.price;
}
export function normalize(text) {
    return String(text).trim().toLocaleLowerCase('uk-UA');
}
export function matchesQuery(item, query) {
    const needle = normalize(query);
    if (needle === '') {
        return true;
    }
    return (normalize(item.title).includes(needle) ||
        normalize(item.location).includes(needle));
}
export function filterByQuery(items, query) {
    const needle = normalize(query);
    if (needle === '') {
        return items.slice();
    }
    return items.filter((item) => normalize(item.title).includes(needle) ||
        normalize(item.location).includes(needle));
}
export function filterByCategory(items, category) {
    if (!category || category === 'all') {
        return items.slice();
    }
    return items.filter((item) => item.category === category);
}
export function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}
export function compareByPriceAsc(a, b) {
    return getPrice(a) - getPrice(b);
}
export function compareByPriceDesc(a, b) {
    return getPrice(b) - getPrice(a);
}
export function compareByDateAsc(a, b) {
    return a.eventDate.localeCompare(b.eventDate);
}
export function compareByDateDesc(a, b) {
    return b.eventDate.localeCompare(a.eventDate);
}
const COMPARATORS = {
    'title-asc': compareByTitle,
    'price-asc': compareByPriceAsc,
    'price-desc': compareByPriceDesc,
    'date-asc': compareByDateAsc,
    'date-desc': compareByDateDesc,
};
export function getComparator(sortKey) {
    return COMPARATORS[sortKey] ?? compareByTitle;
}
export function applyFilters(items, state) {
    const filtered = filterByCategory(filterByQuery(items, state.query), state.category);
    return filtered.toSorted(getComparator(state.sort));
}
export function calculateStats(items) {
    const initial = {
        count: 0,
        total: 0,
        min: Infinity,
        max: -Infinity,
        inStock: 0,
        freeCount: 0,
        nearestDate: null,
    };
    const acc = items.reduce((result, item) => {
        const isEarlier = result.nearestDate === null || item.eventDate < result.nearestDate;
        return {
            count: result.count + 1,
            total: result.total + getPrice(item),
            min: Math.min(result.min, getPrice(item)),
            max: Math.max(result.max, getPrice(item)),
            inStock: result.inStock + (item.inStock ? 1 : 0),
            freeCount: result.freeCount + (getPrice(item) === 0 ? 1 : 0),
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
export function countByCategory(items) {
    return items.reduce((counts, item) => {
        counts[item.category] = (counts[item.category] ?? 0) + 1;
        return counts;
    }, {});
}
//# sourceMappingURL=collection.js.map