import { lookupItem } from './collection.js';
import { EVENTS } from './data.js';
import { renderDetailsResult } from './details.js';
import { requireElement } from './dom.js';
function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
const titleEl = requireElement('#event-title', HTMLHeadingElement);
const breadcrumbEl = requireElement('#breadcrumb-current', HTMLLIElement);
const navBlock = requireElement('#event-nav-block', HTMLDivElement);
const rootContainer = requireElement('#event-details-root', HTMLDivElement);
const reviewsSection = requireElement('#event-reviews-section', HTMLElement);
const result = lookupItem(EVENTS, readItemId(window.location.search));
renderDetailsResult(result, {
    titleEl,
    breadcrumbEl,
    navBlock,
    rootContainer,
    reviewsSection,
});
//# sourceMappingURL=details-page.js.map