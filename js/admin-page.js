import { renderAdminTable } from './admin-table.js';
import { createCard } from './card.js';
import { EVENTS } from './data.js';
import { requireElement } from './dom.js';
import { formDataToItem } from './form-data.js';
import { setupFormValidation } from './form-validation.js';
import { ADMIN_RULES } from './validators.js';
function getTodayIso() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
const eventsBody = requireElement('#admin-events-body');
const rowTemplate = requireElement('#admin-event-row-template');
const eventForm = requireElement('#event-form');
const errorSummary = requireElement('#error-summary');
const previewSection = requireElement('#preview-section');
const previewCard = requireElement('#preview-card');
const previewJson = requireElement('#preview-json');
const cardTemplate = requireElement('#event-card-template');
renderAdminTable(EVENTS, eventsBody, rowTemplate);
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
        const item = formDataToItem(formData);
        const card = createCard(item, cardTemplate);
        previewCard.replaceChildren(card);
        previewJson.textContent = JSON.stringify(item, null, 2);
        previewSection.hidden = false;
    },
    onReset: () => {
        previewSection.hidden = true;
        previewCard.replaceChildren();
        previewJson.textContent = '';
    },
});
//# sourceMappingURL=admin-page.js.map