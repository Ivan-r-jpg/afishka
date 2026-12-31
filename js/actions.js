import { EVENT_COUNT_FORMS, pluralize } from './format.js';
export const CARD_ACTIONS = ['favorite', 'toggle-description'];
export function isCardAction(value) {
    return CARD_ACTIONS.some((action) => action === value);
}
function updateFavoritesCounter(listContainer, counterEl) {
    const count = listContainer.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
    const word = pluralize(count, EVENT_COUNT_FORMS);
    counterEl.textContent = `У вибраному ${count} ${word}`;
}
function toggleFavorite(button, listContainer, counterEl) {
    const isPressed = button.getAttribute('aria-pressed') === 'true';
    const nextState = !isPressed;
    button.setAttribute('aria-pressed', String(nextState));
    button.textContent = nextState ? 'У вибраному' : 'У вибране';
    updateFavoritesCounter(listContainer, counterEl);
}
function toggleDescription(button, card) {
    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    const nextState = !isExpanded;
    const descriptionId = button.getAttribute('aria-controls');
    if (descriptionId === null || descriptionId === '') {
        return;
    }
    const descriptionEl = card.querySelector(`#${CSS.escape(descriptionId)}`);
    if (!(descriptionEl instanceof HTMLElement)) {
        return;
    }
    button.setAttribute('aria-expanded', String(nextState));
    button.textContent = nextState ? 'Сховати опис' : 'Показати опис';
    descriptionEl.hidden = !nextState;
}
function runAction(action, button, card, listContainer, counterEl) {
    switch (action) {
        case 'favorite':
            toggleFavorite(button, listContainer, counterEl);
            break;
        case 'toggle-description':
            toggleDescription(button, card);
            break;
        default: {
            const unreachable = action;
            throw new Error(`Невідома дія ${String(unreachable)}`);
        }
    }
}
export function handleCatalogClick(event, list, counterEl) {
    if (!(event.target instanceof Element)) {
        return;
    }
    const button = event.target.closest('[data-action]');
    if (!(button instanceof HTMLButtonElement)) {
        return;
    }
    if (!list.contains(button)) {
        return;
    }
    const card = button.closest('.event-card');
    const action = button.dataset.action;
    if (card === null || !isCardAction(action)) {
        return;
    }
    runAction(action, button, card, list, counterEl);
}
//# sourceMappingURL=actions.js.map