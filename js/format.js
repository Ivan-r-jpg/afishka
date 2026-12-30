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
export function formatAdmission(admission) {
    switch (admission.admission) {
        case 'free':
            return 'Безкоштовно';
        case 'paid':
            return formatPrice(admission.price);
        default: {
            const exhaustive = admission;
            return exhaustive;
        }
    }
}
export function formatDate(isoDate) {
    return dateFormatter.format(new Date(isoDate));
}
export function pluralize(count, forms) {
    const rule = pluralRules.select(count);
    switch (rule) {
        case 'one':
        case 'few':
        case 'many':
            return forms[rule];
        default:
            return forms.other;
    }
}
export function formatCategory(category) {
    switch (category) {
        case 'concert':
            return 'Концерт';
        case 'lecture':
            return 'Лекція';
        case 'exhibition':
            return 'Виставка';
        case 'performance':
            return 'Вистава';
        case 'workshop':
            return 'Майстер-клас';
        case 'other':
            return 'Інше';
        default: {
            const exhaustive = category;
            return exhaustive;
        }
    }
}
export function buildDetailsUrl(id, baseUrl = window.location.href) {
    const url = new URL('details.html', baseUrl);
    url.searchParams.set('id', String(id));
    return url.href;
}
//# sourceMappingURL=format.js.map