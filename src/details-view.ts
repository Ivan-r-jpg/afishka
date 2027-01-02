import { REQUEST_TIMEOUT_MS } from './config.js';
import { renderEventDetails, renderRelatedEvents } from './details.js';
import { loadDetails } from './details-loader.js';
import type { DetailsData } from './details-loader.js';
import { NotFoundError, isAbortError } from './errors.js';
import type { EventService } from './event-service.js';
import { withTimeout } from './latest-request.js';
import { toErrorState } from './load-state.js';
import type { LoadState } from './load-state.js';
import {
  DEFAULT_RETRY_ATTEMPTS,
  DEFAULT_RETRY_BASE_DELAY_MS,
  retry,
} from './retry.js';

export interface DetailsView {
  readonly titleEl: HTMLHeadingElement;
  readonly breadcrumbEl: HTMLLIElement;
  readonly navBlock: HTMLDivElement;
  readonly statusEl: HTMLParagraphElement;
  readonly rootContainer: HTMLDivElement;
  readonly emptyBox: HTMLDivElement;
  readonly emptyMessage: HTMLParagraphElement;
  readonly errorBox: HTMLDivElement;
  readonly errorMessage: HTMLParagraphElement;
  readonly retryButton: HTMLButtonElement;
  readonly relatedSection: HTMLElement;
  readonly relatedList: HTMLDivElement;
  readonly cardTemplate: HTMLTemplateElement;
  readonly reviewsSection: HTMLElement;
}

function createDetailsSkeleton(): HTMLDivElement {
  const skeleton = document.createElement('div');
  skeleton.className = 'details-skeleton';
  skeleton.setAttribute('aria-hidden', 'true');

  const hero = document.createElement('div');
  hero.className = 'skeleton-block details-skeleton__hero';

  const line1 = document.createElement('div');
  line1.className = 'skeleton-block details-skeleton__line';

  const line2 = document.createElement('div');
  line2.className = 'skeleton-block details-skeleton__line';

  const line3 = document.createElement('div');
  line3.className =
    'skeleton-block details-skeleton__line details-skeleton__line--short';

  skeleton.append(hero, line1, line2, line3);
  return skeleton;
}

export function renderDetailsState(
  view: DetailsView,
  loadState: LoadState<DetailsData>,
  requestedId: string | null = null,
): void {
  switch (loadState.status) {
    case 'loading': {
      view.emptyBox.hidden = true;
      view.errorBox.hidden = true;
      view.retryButton.hidden = true;
      view.navBlock.hidden = true;
      view.relatedSection.hidden = true;
      view.reviewsSection.hidden = true;
      view.statusEl.textContent = 'Завантаження…';
      view.rootContainer.hidden = false;
      view.rootContainer.setAttribute('aria-busy', 'true');
      view.rootContainer.replaceChildren(createDetailsSkeleton());
      break;
    }

    case 'success': {
      const { event, availability, related } = loadState.data;
      document.title = `${event.title} – Afishka`;
      view.titleEl.textContent = event.title;
      view.breadcrumbEl.textContent = event.title;
      view.statusEl.textContent = '';
      view.emptyBox.hidden = true;
      view.errorBox.hidden = true;
      view.retryButton.hidden = true;
      view.rootContainer.hidden = false;
      view.rootContainer.removeAttribute('aria-busy');
      view.navBlock.hidden = false;
      view.relatedSection.hidden = false;
      view.reviewsSection.hidden = false;

      renderEventDetails(event, availability, view.rootContainer);
      renderRelatedEvents(related, view.relatedList, view.cardTemplate);
      break;
    }

    case 'empty': {
      document.title = 'Позицію не знайдено – Afishka';
      view.titleEl.textContent = 'Позицію не знайдено';
      view.breadcrumbEl.textContent = 'Позицію не знайдено';
      view.statusEl.textContent = '';
      view.errorBox.hidden = true;
      view.retryButton.hidden = true;
      view.navBlock.hidden = true;
      view.relatedSection.hidden = true;
      view.reviewsSection.hidden = true;
      view.rootContainer.hidden = true;
      view.rootContainer.removeAttribute('aria-busy');
      view.rootContainer.replaceChildren();

      const trimmedId = requestedId !== null ? requestedId.trim() : '';
      view.emptyMessage.textContent =
        trimmedId !== ''
          ? `Подію з ідентифікатором «${trimmedId}» не знайдено.`
          : 'Не вказано ідентифікатор події.';
      view.emptyBox.hidden = false;
      break;
    }

    case 'error': {
      document.title = 'Помилка завантаження – Afishka';
      view.titleEl.textContent = 'Не вдалося завантажити подію';
      view.breadcrumbEl.textContent = 'Помилка завантаження';
      view.statusEl.textContent = '';
      view.emptyBox.hidden = true;
      view.navBlock.hidden = true;
      view.relatedSection.hidden = true;
      view.reviewsSection.hidden = true;
      view.rootContainer.hidden = true;
      view.rootContainer.removeAttribute('aria-busy');
      view.rootContainer.replaceChildren();

      view.errorMessage.textContent = loadState.message;
      view.retryButton.hidden = !loadState.canRetry;
      view.errorBox.hidden = false;
      break;
    }

    default: {
      const exhaustive: never = loadState;
      throw new Error(`Невідомий стан сторінки деталей: ${String(exhaustive)}`);
    }
  }
}

export async function loadAndRenderDetails(
  service: EventService,
  id: string | null,
  view: DetailsView,
  signal: AbortSignal,
  onSeatsLoaded?: (availableSeats: number | null) => void,
): Promise<void> {
  if (id === null || id.trim() === '') {
    renderDetailsState(view, { status: 'empty' }, id);
    return;
  }

  renderDetailsState(view, { status: 'loading' }, id);
  const startTime = performance.now();

  try {
    const data = await retry(
      () => loadDetails(service, id, withTimeout(signal, REQUEST_TIMEOUT_MS)),
      {
        attempts: DEFAULT_RETRY_ATTEMPTS,
        baseDelayMs: DEFAULT_RETRY_BASE_DELAY_MS,
        signal,
      },
    );

    if (signal.aborted) {
      return;
    }

    const elapsedMs = performance.now() - startTime;
    console.log(`Сторінку деталей завантажено за ${elapsedMs.toFixed(1)} мс`);

    if (onSeatsLoaded !== undefined) {
      const seats =
        data.availability !== null
          ? data.availability.availableSeats
          : data.event.availableSeats;
      onSeatsLoaded(seats);
    }

    renderDetailsState(view, { status: 'success', data }, id);
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }

    if (error instanceof NotFoundError) {
      renderDetailsState(view, { status: 'empty' }, error.id);
      return;
    }

    renderDetailsState(view, toErrorState(error), id);
    console.error(error);
  }
}