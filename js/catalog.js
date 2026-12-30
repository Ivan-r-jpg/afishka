import { createCard } from './card.js';
import { formatCategory } from './format.js';
function buildEmptyMessage({ query = '', category = 'all', totalCount = 0 }) {
    if (totalCount === 0) {
        return 'У каталозі наразі немає жодної події.';
    }
    const trimmedQuery = query.trim();
    const hasQuery = trimmedQuery !== '';
    const hasCategory = category !== 'all';
    if (hasQuery && hasCategory) {
        return `За запитом «${trimmedQuery}» у категорії «${formatCategory(category)}» нічого не знайдено.`;
    }
    if (hasQuery) {
        return `За запитом «${trimmedQuery}» нічого не знайдено.`;
    }
    if (hasCategory) {
        return `У категорії «${formatCategory(category)}» наразі немає подій.`;
    }
    return 'Наразі подій за вашим запитом не знайдено.';
}
export function createEmptyState(options = {}) {
    const { totalCount = 0, onReset = null } = options;
    const box = document.createElement('div');
    box.className = 'events-list__empty';
    const messageEl = document.createElement('p');
    messageEl.textContent = buildEmptyMessage(options);
    box.append(messageEl);
    if (totalCount > 0 && typeof onReset === 'function') {
        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'button button--secondary';
        resetBtn.textContent = 'Скинути фільтри';
        resetBtn.addEventListener('click', onReset);
        box.append(resetBtn);
    }
    return box;
}
export function renderCatalog(items, container, template, options = {}) {
    const { query = '', category = 'all', totalCount = items.length, onReset = null, } = options;
    if (items.length === 0) {
        container.replaceChildren(createEmptyState({ query, category, totalCount, onReset }));
        return 0;
    }
    const cards = items.map((item) => createCard(item, template, query));
    container.replaceChildren(...cards);
    return cards.length;
}
//# sourceMappingURL=catalog.js.map