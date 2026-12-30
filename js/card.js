import { buildDetailsUrl, formatAdmission, formatCategory, formatDate, } from './format.js';
import { createHighlightedText } from './highlight.js';
export function createCard(item, template, query = '') {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector('.event-card');
    card.dataset.id = String(item.eventId);
    card.dataset.inStock = String(item.inStock);
    const image = card.querySelector('.event-card__image');
    image.src = item.poster;
    image.alt = item.imageAlt;
    image.title = item.title;
    const link = card.querySelector('.event-card__link');
    link.href = buildDetailsUrl(item.eventId);
    link.replaceChildren(...createHighlightedText(item.title, query));
    card.querySelector('.event-card__category-value').textContent =
        formatCategory(item.category);
    const descriptionId = `description-${item.eventId}`;
    const descriptionEl = card.querySelector('.event-card__description');
    descriptionEl.id = descriptionId;
    descriptionEl.textContent = item.description;
    const toggleBtn = card.querySelector('[data-action="toggle-description"]');
    toggleBtn.setAttribute('aria-controls', descriptionId);
    card.querySelector('.event-card__venue').textContent =
        `Місце проведення: ${item.location}`;
    const priceValue = item.admission.admission === 'free' ? 0 : item.admission.price;
    const priceEl = card.querySelector('.event-card__price-value');
    priceEl.value = String(priceValue);
    priceEl.textContent = formatAdmission(item.admission);
    const dateEl = card.querySelector('.event-card__date-value');
    dateEl.dateTime = item.eventDate;
    dateEl.textContent = formatDate(item.eventDate);
    const statusEl = card.querySelector('.event-card__status');
    statusEl.dataset.status = item.inStock ? 'available' : 'sold-out';
    statusEl.textContent = item.inStock ? 'Квитки у продажу' : 'Квитки розпродано';
    return card;
}
//# sourceMappingURL=card.js.map