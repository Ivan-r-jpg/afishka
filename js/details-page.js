import { EVENTS } from './data.js';
import { renderEventDetails, renderNotFound } from './details.js';
import { requireElement } from './dom.js';
const titleEl = requireElement('#event-title');
const breadcrumbEl = requireElement('#breadcrumb-current');
const navBlock = requireElement('#event-nav-block');
const rootContainer = requireElement('#event-details-root');
const reviewsSection = requireElement('#event-reviews-section');
const idParam = new URLSearchParams(window.location.search).get('id');
const eventItem = idParam !== null
    ? (EVENTS.find((item) => String(item.eventId) === idParam) ?? null)
    : null;
if (eventItem === null) {
    document.title = 'Позицію не знайдено – Afishka';
    titleEl.textContent = 'Позицію не знайдено';
    breadcrumbEl.textContent = 'Позицію не знайдено';
    navBlock.hidden = true;
    reviewsSection.hidden = true;
    renderNotFound(rootContainer, idParam);
}
else {
    document.title = `${eventItem.title} – Afishka`;
    titleEl.textContent = eventItem.title;
    breadcrumbEl.textContent = eventItem.title;
    renderEventDetails(eventItem, rootContainer);
}
//# sourceMappingURL=details-page.js.map