import { formatCategory, formatDate, formatPrice } from './format.js';
function createStatItem(label, value) {
    const item = document.createElement('div');
    item.className = 'stats-panel__item';
    const dt = document.createElement('dt');
    dt.className = 'stats-panel__label';
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.className = 'stats-panel__value';
    dd.textContent = value;
    item.append(dt, dd);
    return item;
}
function formatCategoryCounts(categoryCounts) {
    const entries = Object.entries(categoryCounts);
    if (entries.length === 0) {
        return '—';
    }
    return entries
        .map(([category, count]) => `${formatCategory(category)}: ${count}`)
        .join(', ');
}
export function renderStats(stats, categoryCounts, container) {
    const items = [
        createStatItem('Знайдено подій', String(stats.count)),
        createStatItem('Середня ціна', stats.average === null ? '—' : formatPrice(stats.average)),
        createStatItem('Мін. / Макс. ціна', stats.min === null
            ? '—'
            : `${formatPrice(stats.min)} / ${formatPrice(stats.max)}`),
        createStatItem('Найближча подія', stats.nearestDate === null ? '—' : formatDate(stats.nearestDate)),
        createStatItem('Безкоштовних', String(stats.freeCount)),
        createStatItem('Квитки у продажу', String(stats.inStock)),
        createStatItem('За типами', formatCategoryCounts(categoryCounts)),
    ];
    container.replaceChildren(...items);
}
//# sourceMappingURL=stats.js.map