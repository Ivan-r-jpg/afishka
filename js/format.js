const priceFormatter = new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});
const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
    dateStyle: 'long',
    timeZone: 'UTC',
});
const pluralRules = new Intl.PluralRules('uk-UA');
const CATEGORY_LABELS = {
    concert: 'Концерт',
    lecture: 'Лекція',
    exhibition: 'Виставка',
    performance: 'Вистава',
    workshop: 'Майстер-клас',
    other: 'Інше',
};
export const EVENT_COUNT_FORMS = {
    one: 'подія',
    few: 'події',
    many: 'подій',
    other: 'події',
};
export function formatPrice(price) {
    if (price === 0) {
        return 'Безкоштовно';
    }
    return priceFormatter.format(price);
}
export function formatDate(isoDate) {
    return dateFormatter.format(new Date(isoDate));
}
export function pluralize(count, forms) {
    return forms[pluralRules.select(count)];
}
export function formatCategory(category) {
    return CATEGORY_LABELS[category] ?? category;
}
export function buildDetailsUrl(id, baseUrl = window.location.href) {
    const url = new URL('details.html', baseUrl);
    url.searchParams.set('id', String(id));
    return url.href;
}
//# sourceMappingURL=format.js.map