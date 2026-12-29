import { createCard } from './card.js';

export function createEmptyState(
  message = 'Наразі подій за вашим запитом не знайдено.',
) {
  const emptyEl = document.createElement('p');
  emptyEl.className = 'events-list__empty';
  emptyEl.textContent = message;
  return emptyEl;
}

export function renderCatalog(items, container, template) {
  if (items.length === 0) {
    container.replaceChildren(createEmptyState());
    return 0;
  }

  const cards = items.map((item) => createCard(item, template));
  container.replaceChildren(...cards);
  return cards.length;
}