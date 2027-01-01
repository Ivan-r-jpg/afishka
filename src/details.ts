import { createCard } from './card.js';
import { loadDetails } from './details-loader.js';
import type { DetailsData } from './details-loader.js';
import { NotFoundError, isAbortError } from './errors.js';
import type { EventService } from './event-service.js';
import { formatAdmission, formatCategory, formatDate } from './format.js';
import type { AvailabilityInfo } from './types/availability.js';
import type { EventItem, ScheduleItem } from './types/event.js';

export interface DetailsPageElements {
  titleEl: HTMLHeadingElement;
  breadcrumbEl: HTMLLIElement;
  navBlock: HTMLDivElement;
  statusEl: HTMLParagraphElement;
  rootContainer: HTMLDivElement;
  relatedSection: HTMLElement;
  relatedList: HTMLDivElement;
  cardTemplate: HTMLTemplateElement;
  reviewsSection: HTMLElement;
}

const dateTimeFormatter = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function createSpecItem(label: string, valueNode: string | Node): HTMLDivElement {
  const item = document.createElement('div');
  item.className = 'event-specs__item';

  const dt = document.createElement('dt');
  dt.className = 'event-specs__label';
  dt.textContent = label;

  const dd = document.createElement('dd');
  dd.className = 'event-specs__value';
  if (typeof valueNode === 'string') {
    dd.textContent = valueNode;
  } else {
    dd.append(valueNode);
  }

  item.append(dt, dd);
  return item;
}

function createAvailabilitySection(
  availability: AvailabilityInfo | null,
): HTMLElement {
  const section = document.createElement('section');
  section.className = 'event-availability';
  section.id = 'event-availability';

  const heading = document.createElement('h2');
  heading.className = 'event-availability__title';
  heading.textContent = 'Наявність вільних місць';
  section.append(heading);

  if (availability === null) {
    const notice = document.createElement('p');
    notice.className = 'event-availability__notice';
    notice.textContent = 'Дані про вільні місця тимчасово недоступні.';
    section.append(notice);
    return section;
  }

  if (availability.availableSeats === null) {
    const notice = document.createElement('p');
    notice.className = 'event-availability__notice';
    notice.textContent =
      'Кількість вільних місць для цієї події не обліковується.';
    section.append(notice);
    return section;
  }

  const info = document.createElement('p');
  info.className = 'event-availability__notice';
  if (availability.availableSeats === 0) {
    info.textContent = 'Вільних місць наразі немає (квитки розпродано).';
  } else if (availability.totalSeats !== null) {
    info.textContent = `Вільних місць: ${availability.availableSeats} із ${availability.totalSeats}`;
  } else {
    info.textContent = `Вільних місць: ${availability.availableSeats}`;
  }

  const updated = document.createElement('p');
  updated.className = 'event-availability__meta';
  const parsedDate = new Date(availability.updatedAt);
  const formattedUpdate = Number.isNaN(parsedDate.getTime())
    ? availability.updatedAt
    : dateTimeFormatter.format(parsedDate);
  updated.textContent = `Оновлено: ${formattedUpdate}`;

  section.append(info, updated);
  return section;
}

function createScheduleTable(schedule: readonly ScheduleItem[]): HTMLElement {
  const section = document.createElement('section');
  section.className = 'event-program';
  section.id = 'event-table';

  const heading = document.createElement('h2');
  heading.className = 'event-program__title';
  heading.textContent = 'Програма заходу';

  const wrap = document.createElement('div');
  wrap.className = 'table-wrap';

  const table = document.createElement('table');
  table.className = 'event-table';
  table.setAttribute('aria-label', 'Розклад події');

  const caption = document.createElement('caption');
  caption.className = 'event-table__caption';
  caption.textContent = 'Розклад події';

  const thead = document.createElement('thead');
  thead.className = 'event-table__head';
  const headRow = document.createElement('tr');
  headRow.className = 'event-table__row';

  for (const colTitle of ['Час', 'Частина програми', 'Місце']) {
    const th = document.createElement('th');
    th.className = 'event-table__header';
    th.scope = 'col';
    th.textContent = colTitle;
    headRow.append(th);
  }
  thead.append(headRow);

  const tbody = document.createElement('tbody');
  tbody.className = 'event-table__body';

  for (const entry of schedule) {
    const row = document.createElement('tr');
    row.className = 'event-table__row';

    const timeCell = document.createElement('th');
    timeCell.className = 'event-table__data';
    timeCell.scope = 'row';
    const timeEl = document.createElement('time');
    timeEl.dateTime = entry.time;
    timeEl.textContent = entry.time;
    timeCell.append(timeEl);

    const partCell = document.createElement('td');
    partCell.className = 'event-table__data';
    partCell.textContent = entry.part;

    const placeCell = document.createElement('td');
    placeCell.className = 'event-table__data';
    placeCell.textContent = entry.place;

    row.append(timeCell, partCell, placeCell);
    tbody.append(row);
  }

  table.append(caption, thead, tbody);
  wrap.append(table);
  section.append(heading, wrap);
  return section;
}

export function renderEventDetails(
  item: EventItem,
  availability: AvailabilityInfo | null,
  container: HTMLElement,
): void {
  const overview = document.createElement('div');
  overview.className = 'event-overview';

  const figure = document.createElement('figure');
  figure.className = 'event-description__figure';

  const img = document.createElement('img');
  img.src = item.poster;
  img.alt = item.imageAlt;
  img.title = item.title;
  img.width = 1200;
  img.height = 800;

  const figcaption = document.createElement('figcaption');
  figcaption.className = 'event-description__caption';
  figcaption.textContent = item.title;

  figure.append(img, figcaption);

  const detailsSection = document.createElement('section');
  detailsSection.className = 'event-details';
  detailsSection.id = 'event-details';

  const detailsTitle = document.createElement('h2');
  detailsTitle.className = 'event-details__title';
  detailsTitle.textContent = 'Детальна інформація про подію';

  const specsList = document.createElement('dl');
  specsList.className = 'event-specs';

  const priceValue =
    item.admission.admission === 'free' ? 0 : item.admission.price;
  const priceData = document.createElement('data');
  priceData.value = String(priceValue);
  priceData.textContent = formatAdmission(item.admission);

  const dateTime = document.createElement('time');
  dateTime.dateTime = item.eventDate;
  dateTime.textContent = formatDate(item.eventDate);

  const statusData = document.createElement('data');
  statusData.value = item.inStock ? 'available' : 'sold-out';
  statusData.textContent = item.inStock
    ? 'Активна (квитки у продажу)'
    : 'Квитки розпродано';

  specsList.append(
    createSpecItem('Артикул:', item.eventCode),
    createSpecItem('Категорія:', formatCategory(item.category)),
    createSpecItem('Ціна квитка:', priceData),
    createSpecItem('Дата проведення:', dateTime),
    createSpecItem('Місце проведення:', item.location),
    createSpecItem('Статус події:', statusData),
  );

  detailsSection.append(detailsTitle, specsList);

  const descriptionSection = document.createElement('section');
  descriptionSection.className = 'event-description';
  descriptionSection.id = 'event-description';

  const descTitle = document.createElement('h2');
  descTitle.className = 'event-description__title';
  descTitle.textContent = 'Опис події';

  const descText = document.createElement('p');
  descText.className = 'event-description__text';
  descText.textContent = item.description;

  descriptionSection.append(descTitle, descText);
  overview.append(figure, detailsSection, descriptionSection);

  const availabilitySection = createAvailabilitySection(availability);
  const programSection = createScheduleTable(item.schedule);
  container.replaceChildren(overview, availabilitySection, programSection);
}

export function renderRelatedEvents(
  related: readonly EventItem[],
  container: HTMLElement,
  template: HTMLTemplateElement,
): void {
  if (related.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'related-events__empty';
    empty.textContent = 'Інших подій у цьому місті наразі немає.';
    container.replaceChildren(empty);
    return;
  }

  const cards = related.map((item) => createCard(item, template));
  container.replaceChildren(...cards);
}

export function renderNotFound(
  container: HTMLElement,
  requestedId: string | null,
): void {
  const box = document.createElement('section');
  box.className = 'events-list__empty';

  const text = document.createElement('p');
  text.textContent = requestedId
    ? `Подію з ідентифікатором «${requestedId}» не знайдено.`
    : 'Не вказано ідентифікатор події.';

  const link = document.createElement('a');
  link.className = 'button button--primary';
  link.href = 'index.html';
  link.textContent = 'Повернутися до каталогу';

  box.append(text, link);
  container.replaceChildren(box);
}

export function showDetailsLoading(elements: DetailsPageElements): void {
  elements.statusEl.textContent = 'Завантаження…';
  elements.rootContainer.setAttribute('aria-busy', 'true');
  elements.navBlock.hidden = true;
  elements.relatedSection.hidden = true;
  elements.reviewsSection.hidden = true;

  const loadingBox = document.createElement('div');
  loadingBox.className = 'events-list__loading';

  const text = document.createElement('p');
  text.textContent = 'Завантаження інформації про подію…';
  loadingBox.append(text);

  elements.rootContainer.replaceChildren(loadingBox);
}

export function showDetailsNotFound(
  elements: DetailsPageElements,
  requestedId: string | null,
): void {
  document.title = 'Позицію не знайдено – Afishka';
  elements.titleEl.textContent = 'Позицію не знайдено';
  elements.breadcrumbEl.textContent = 'Позицію не знайдено';
  elements.statusEl.textContent = '';
  elements.rootContainer.removeAttribute('aria-busy');
  elements.navBlock.hidden = true;
  elements.relatedSection.hidden = true;
  elements.reviewsSection.hidden = true;
  renderNotFound(elements.rootContainer, requestedId);
}

export function showDetailsError(elements: DetailsPageElements): void {
  document.title = 'Помилка завантаження – Afishka';
  elements.titleEl.textContent = 'Не вдалося завантажити подію';
  elements.breadcrumbEl.textContent = 'Помилка завантаження';
  elements.statusEl.textContent = 'Не вдалося завантажити дані про подію';
  elements.rootContainer.removeAttribute('aria-busy');
  elements.navBlock.hidden = true;
  elements.relatedSection.hidden = true;
  elements.reviewsSection.hidden = true;

  const errorBox = document.createElement('section');
  errorBox.className = 'events-list__error';
  errorBox.setAttribute('role', 'alert');

  const text = document.createElement('p');
  text.textContent =
    'Не вдалося завантажити сторінку події. Сервіс тимчасово недоступний.';

  const link = document.createElement('a');
  link.className = 'button button--primary';
  link.href = 'index.html';
  link.textContent = 'Повернутися до каталогу';

  errorBox.append(text, link);
  elements.rootContainer.replaceChildren(errorBox);
}

export function renderDetailsData(
  data: DetailsData,
  elements: DetailsPageElements,
): void {
  const { event, availability, related } = data;
  document.title = `${event.title} – Afishka`;
  elements.titleEl.textContent = event.title;
  elements.breadcrumbEl.textContent = event.title;
  elements.statusEl.textContent = '';
  elements.rootContainer.removeAttribute('aria-busy');
  elements.navBlock.hidden = false;
  elements.relatedSection.hidden = false;
  elements.reviewsSection.hidden = false;

  renderEventDetails(event, availability, elements.rootContainer);
  renderRelatedEvents(related, elements.relatedList, elements.cardTemplate);
}

export async function loadAndRenderDetails(
  service: EventService,
  id: string | null,
  elements: DetailsPageElements,
  onSeatsLoaded?: (availableSeats: number | null) => void,
): Promise<void> {
  if (id === null || id.trim() === '') {
    showDetailsNotFound(elements, id);
    return;
  }

  showDetailsLoading(elements);
  const startTime = performance.now();

  try {
    const data = await loadDetails(service, id);
    const elapsedMs = performance.now() - startTime;
    console.log(`Сторінку деталей завантажено за ${elapsedMs.toFixed(1)} мс`);

    if (onSeatsLoaded !== undefined) {
      const seats =
        data.availability !== null
          ? data.availability.availableSeats
          : data.event.availableSeats;
      onSeatsLoaded(seats);
    }

    renderDetailsData(data, elements);
  } catch (error: unknown) {
    if (isAbortError(error)) {
      return;
    }

    if (error instanceof NotFoundError) {
      showDetailsNotFound(elements, error.id);
      return;
    }

    showDetailsError(elements);
    console.error(error);
  }
}