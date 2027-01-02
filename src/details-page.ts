import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { loadAndRenderDetails } from './details-view.js';
import type { DetailsView } from './details-view.js';
import { requireElement } from './dom.js';
import { setupFeedbackForm } from './feedback.js';
import { createLatestRequest } from './latest-request.js';

const currentUrl = new URL(window.location.href);
const service = createService(
  readDataSource(currentUrl),
  currentUrl.search,
);
const nextSignal = createLatestRequest();
const itemId = currentUrl.searchParams.get('id');

const view: DetailsView = {
  titleEl: requireElement('#event-title', HTMLHeadingElement),
  breadcrumbEl: requireElement('#breadcrumb-current', HTMLLIElement),
  navBlock: requireElement('#event-nav-block', HTMLDivElement),
  statusEl: requireElement('#details-status', HTMLParagraphElement),
  rootContainer: requireElement('#event-details-root', HTMLDivElement),
  emptyBox: requireElement('#details-empty', HTMLDivElement),
  emptyMessage: requireElement('#details-empty-message', HTMLParagraphElement),
  errorBox: requireElement('#details-error', HTMLDivElement),
  errorMessage: requireElement('#details-error-message', HTMLParagraphElement),
  retryButton: requireElement('#details-retry-btn', HTMLButtonElement),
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

function refreshDetails(): void {
  currentAvailableSeats = null;
  void loadAndRenderDetails(service, itemId, view, nextSignal(), (seats) => {
    currentAvailableSeats = seats;
  });
}

view.retryButton.addEventListener('click', () => {
  refreshDetails();
});

refreshDetails();