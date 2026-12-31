import { requireElement } from './dom.js';
import {
  buildDetailsUrl,
  formatAdmission,
  formatCategory,
  formatDate,
} from './format.js';
import { createHighlightedText } from './highlight.js';
import type { EventItem } from './types/event.js';

export function createCard(
  item: EventItem,
  template: HTMLTemplateElement,
  query = '',
): HTMLElement {
  const fragment = document.importNode(template.content, true);
  const card = requireElement('.event-card', HTMLElement, fragment);

  card.dataset.id = String(item.eventId);
  card.dataset.inStock = String(item.inStock);

  const image = requireElement('.event-card__image', HTMLImageElement, card);
  image.src = item.poster;
  image.alt = item.imageAlt;
  image.title = item.title;

  const link = requireElement('.event-card__link', HTMLAnchorElement, card);
  link.href = buildDetailsUrl(item.eventId);
  link.replaceChildren(...createHighlightedText(item.title, query));

  requireElement(
    '.event-card__category-value',
    HTMLSpanElement,
    card,
  ).textContent = formatCategory(item.category);

  const descriptionId = `description-${item.eventId}`;
  const descriptionEl = requireElement(
    '.event-card__description',
    HTMLParagraphElement,
    card,
  );
  descriptionEl.id = descriptionId;
  descriptionEl.textContent = item.description;

  const toggleBtn = requireElement(
    '[data-action="toggle-description"]',
    HTMLButtonElement,
    card,
  );
  toggleBtn.setAttribute('aria-controls', descriptionId);

  requireElement('.event-card__venue', HTMLParagraphElement, card).textContent =
    `Місце проведення: ${item.location}`;

  const priceValue =
    item.admission.admission === 'free' ? 0 : item.admission.price;
  const priceEl = requireElement(
    '.event-card__price-value',
    HTMLDataElement,
    card,
  );
  priceEl.value = String(priceValue);
  priceEl.textContent = formatAdmission(item.admission);

  const dateEl = requireElement(
    '.event-card__date-value',
    HTMLTimeElement,
    card,
  );
  dateEl.dateTime = item.eventDate;
  dateEl.textContent = formatDate(item.eventDate);

  const statusEl = requireElement(
    '.event-card__status',
    HTMLParagraphElement,
    card,
  );
  statusEl.dataset.status = item.inStock ? 'available' : 'sold-out';
  statusEl.textContent = item.inStock ? 'Квитки у продажу' : 'Квитки розпродано';

  return card;
}