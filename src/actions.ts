import { EVENT_COUNT_FORMS, pluralize } from './format.js';

export const CARD_ACTIONS = ['favorite', 'toggle-description'] as const;
export type CardAction = (typeof CARD_ACTIONS)[number];

export function isCardAction(
  value: string | undefined,
): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}

function updateFavoritesCounter(
  listContainer: HTMLElement,
  counterEl: HTMLElement,
): void {
  const count = listContainer.querySelectorAll(
    '[data-action="favorite"][aria-pressed="true"]',
  ).length;
  const word = pluralize(count, EVENT_COUNT_FORMS);
  counterEl.textContent = `У вибраному ${count} ${word}`;
}

function toggleFavorite(
  button: HTMLButtonElement,
  listContainer: HTMLElement,
  counterEl: HTMLElement,
): void {
  const isPressed = button.getAttribute('aria-pressed') === 'true';
  const nextState = !isPressed;

  button.setAttribute('aria-pressed', String(nextState));
  button.textContent = nextState ? 'У вибраному' : 'У вибране';

  updateFavoritesCounter(listContainer, counterEl);
}

function toggleDescription(button: HTMLButtonElement, card: Element): void {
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

function runAction(
  action: CardAction,
  button: HTMLButtonElement,
  card: Element,
  listContainer: HTMLElement,
  counterEl: HTMLElement,
): void {
  switch (action) {
    case 'favorite':
      toggleFavorite(button, listContainer, counterEl);
      break;
    case 'toggle-description':
      toggleDescription(button, card);
      break;
    default: {
      const unreachable: never = action;
      throw new Error(`Невідома дія ${String(unreachable)}`);
    }
  }
}

export function handleCatalogClick(
  event: MouseEvent,
  list: HTMLElement,
  counterEl: HTMLElement,
): void {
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