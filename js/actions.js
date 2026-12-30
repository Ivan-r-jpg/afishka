import { EVENT_COUNT_FORMS, pluralize } from './format.js';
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
    const descriptionEl = card.querySelector(`#${CSS.escape(descriptionId)}`);
    if (descriptionEl === null) {
        return;
    }
    button.setAttribute('aria-expanded', String(nextState));
    button.textContent = nextState ? 'Сховати опис' : 'Показати опис';
    descriptionEl.hidden = !nextState;
}
export function createCatalogClickHandler(counterEl) {
    return function handleCatalogClick(event) {
        const button = event.target.closest('[data-action]');
        if (button === null || !event.currentTarget.contains(button)) {
            return;
        }
        const card = button.closest('.event-card');
        if (card === null) {
            return;
        }
        if (button.dataset.action === 'favorite') {
            toggleFavorite(button, event.currentTarget, counterEl);
        }
        else if (button.dataset.action === 'toggle-description') {
            toggleDescription(button, card);
        }
    };
}
//# sourceMappingURL=actions.js.map