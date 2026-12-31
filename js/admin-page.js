import { renderAdminTable } from './admin-table.js';
import { createCard } from './card.js';
import { EVENTS } from './data.js';
import { requireElement } from './dom.js';
import { formDataToItem, showParseError, syncAdmissionField, } from './form-data.js';
import { setupFormValidation } from './form-validation.js';
import { ADMIN_RULES } from './validators.js';
function getTodayIso() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
const eventsBody = requireElement('#admin-events-body', HTMLTableSectionElement);
const rowTemplate = requireElement('#admin-event-row-template', HTMLTemplateElement);
const eventForm = requireElement('#event-form', HTMLFormElement);
const errorSummary = requireElement('#error-summary', HTMLDivElement);
const previewSection = requireElement('#preview-section', HTMLElement);
const previewCard = requireElement('#preview-card', HTMLDivElement);
const previewJson = requireElement('#preview-json', HTMLPreElement);
const cardTemplate = requireElement('#event-card-template', HTMLTemplateElement);
renderAdminTable(EVENTS, eventsBody, rowTemplate);
syncAdmissionField(eventForm);
eventForm.addEventListener('change', (event) => {
    if (event.target instanceof HTMLInputElement &&
        event.target.name === 'admission') {
        syncAdmissionField(eventForm);
    }
});
setupFormValidation(eventForm, {
    rules: ADMIN_RULES,
    summaryEl: errorSummary,
    dependencies: {
        startTime: ['endTime'],
    },
    getContext: () => ({
        items: EVENTS,
        currentId: null,
        today: getTodayIso(),
    }),
    onSuccess: (formData) => {
        const parsed = formDataToItem(formData);
        if (!parsed.ok) {
            previewSection.hidden = true;
            previewCard.replaceChildren();
            previewJson.textContent = '';
            showParseError(eventForm, parsed.field, formData);
            return;
        }
        const card = createCard(parsed.item, cardTemplate);
        previewCard.replaceChildren(card);
        previewJson.textContent = JSON.stringify(parsed.item, null, 2);
        previewSection.hidden = false;
    },
    onReset: () => {
        previewSection.hidden = true;
        previewCard.replaceChildren();
        previewJson.textContent = '';
        queueMicrotask(() => syncAdmissionField(eventForm));
    },
});
//# sourceMappingURL=admin-page.js.map