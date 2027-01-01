import { loadAndRenderDetails } from './details.js';
import type { DetailsPageElements } from './details.js';
import { requireElement } from './dom.js';
import { setupFeedbackForm } from './feedback.js';
import { createMockService, readMockOptions } from './mock-service.js';

function readItemId(search: string): string | null {
  return new URLSearchParams(search).get('id');
}

const service = createMockService(readMockOptions(window.location.search));

const elements: DetailsPageElements = {
  titleEl: requireElement('#event-title', HTMLHeadingElement),
  breadcrumbEl: requireElement('#breadcrumb-current', HTMLLIElement),
  navBlock: requireElement('#event-nav-block', HTMLDivElement),
  statusEl: requireElement('#details-status', HTMLParagraphElement),
  rootContainer: requireElement('#event-details-root', HTMLDivElement),
  relatedSection: requireElement('#related-events', HTMLElement),
  relatedList: requireElement('#related-events-list', HTMLDivElement),
  cardTemplate: requireElement('#event-card-template', HTMLTemplateElement),
  reviewsSection: requireElement('#event-reviews-section', HTMLElement),
};

let currentAvailableSeats: number | null = null;

setupFeedbackForm(
  {
    form: requireElement('#review-form', HTMLFormElement),
    errorSummary: requireElement('#review-error-summary', HTMLDivElement),
    successEl: requireElement('#review-success', HTMLParagraphElement),
  },
  () => currentAvailableSeats,
);

void loadAndRenderDetails(
  service,
  readItemId(window.location.search),
  elements,
  (seats) => {
    currentAvailableSeats = seats;
  },
);