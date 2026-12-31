import { lookupItem } from './collection.js';
import { createCard } from './card.js';
import { EVENTS } from './data.js';
import { requireElement } from './dom.js';
import { fillForm, formDataToItem } from './form-data.js';
import { setupFormValidation } from './form-validation.js';
import { ADMIN_RULES } from './validators.js';
function getTodayIso() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
function renderNotFound(container, requestedId) {
    const box = document.createElement('section');
    box.className = 'events-list__empty';
    const text = document.createElement('p');
    text.textContent = requestedId
        ? `Подію з ідентифікатором «${requestedId}» не знайдено.`
        : 'Не вказано ідентифікатор події для редагування.';
    const link = document.createElement('a');
    link.className = 'button button--primary';
    link.href = 'admin.html';
    link.textContent = 'Повернутися до адміністрування';
    box.append(text, link);
    container.replaceChildren(box);
    container.hidden = false;
}
const titleEl = requireElement('#edit-title', HTMLHeadingElement);
const breadcrumbEl = requireElement('#breadcrumb-current', HTMLLIElement);
const notFoundContainer = requireElement('#edit-not-found', HTMLDivElement);
const editSection = requireElement('#event-edit-section', HTMLElement);
const idParam = new URLSearchParams(window.location.search).get('id');
const result = lookupItem(EVENTS, idParam);
if (result.status === 'not-found') {
    document.title = 'Позицію не знайдено – Afishka';
    titleEl.textContent = 'Позицію не знайдено';
    breadcrumbEl.textContent = 'Позицію не знайдено';
    editSection.hidden = true;
    renderNotFound(notFoundContainer, result.id);
}
else {
    const eventItem = result.item;
    const editForm = requireElement('#event-edit-form', HTMLFormElement);
    const errorSummary = requireElement('#error-summary', HTMLDivElement);
    const previewSection = requireElement('#preview-section', HTMLElement);
    const previewCard = requireElement('#preview-card', HTMLDivElement);
    const previewJson = requireElement('#preview-json', HTMLPreElement);
    const cardTemplate = requireElement('#event-card-template', HTMLTemplateElement);
    document.title = `Редагування: ${eventItem.title} – Afishka`;
    titleEl.textContent = eventItem.title;
    breadcrumbEl.textContent = `Редагування: ${eventItem.title}`;
    function populateForm() {
        fillForm(editForm, eventItem);
        const agreement = editForm.elements.namedItem('agreement');
        if (agreement) {
            agreement.checked = true;
        }
    }
    populateForm();
    setupFormValidation(editForm, {
        rules: ADMIN_RULES,
        summaryEl: errorSummary,
        dependencies: {
            startTime: ['endTime'],
        },
        getContext: () => ({
            items: EVENTS,
            currentId: eventItem.eventId,
            today: getTodayIso(),
        }),
        onSuccess: (formData) => {
            const updatedItem = formDataToItem(formData, eventItem);
            const card = createCard(updatedItem, cardTemplate);
            previewCard.replaceChildren(card);
            previewJson.textContent = JSON.stringify(updatedItem, null, 2);
            previewSection.hidden = false;
        },
        onReset: (event) => {
            event.preventDefault();
            populateForm();
            previewSection.hidden = true;
            previewCard.replaceChildren();
            previewJson.textContent = '';
        },
    });
}
//# sourceMappingURL=admin-edit-page.js.map