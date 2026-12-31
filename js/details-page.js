import { lookupItem } from './collection.js';
import { EVENTS } from './data.js';
import { renderEventDetails, renderNotFound } from './details.js';
import { requireElement } from './dom.js';
const titleEl = requireElement('#event-title', HTMLHeadingElement);
const breadcrumbEl = requireElement('#breadcrumb-current', HTMLLIElement);
const navBlock = requireElement('#event-nav-block', HTMLDivElement);
const rootContainer = requireElement('#event-details-root', HTMLDivElement);
const reviewsSection = requireElement('#event-reviews-section', HTMLElement);
const idParam = new URLSearchParams(window.location.search).get('id');
const result = lookupItem(EVENTS, idParam);
if (result.status === 'not-found') {
    document.title = 'Позицію не знайдено – Afishka';
    titleEl.textContent = 'Позицію не знайдено';
    breadcrumbEl.textContent = 'Позицію не знайдено';
    navBlock.hidden = true;
    reviewsSection.hidden = true;
    renderNotFound(rootContainer, result.id);
}
else {
    const eventItem = result.item;
    document.title = `${eventItem.title} – Afishka`;
    titleEl.textContent = eventItem.title;
    breadcrumbEl.textContent = eventItem.title;
    renderEventDetails(eventItem, rootContainer);
}
//# sourceMappingURL=details-page.js.map