import { EVENTS } from './data.js';
import { requireElement } from './dom.js';
import { setupFormValidation } from './form-validation.js';
import { FEEDBACK_RULES } from './validators.js';
const reviewForm = requireElement('#review-form', HTMLFormElement);
const errorSummary = requireElement('#review-error-summary', HTMLDivElement);
const successEl = requireElement('#review-success', HTMLParagraphElement);
const idParam = new URLSearchParams(window.location.search).get('id');
const eventItem = idParam !== null
    ? (EVENTS.find((item) => String(item.eventId) === idParam) ?? null)
    : null;
setupFormValidation(reviewForm, {
    rules: FEEDBACK_RULES,
    summaryEl: errorSummary,
    getContext: () => ({
        availableSeats: eventItem?.availableSeats ?? null,
    }),
    onSuccess: () => {
        reviewForm.reset();
        successEl.textContent =
            'Дякуємо! Ваш відгук успішно надіслано та збережено для перевірки.';
        successEl.hidden = false;
    },
    onReset: () => {
        successEl.hidden = true;
        successEl.textContent = '';
    },
});
//# sourceMappingURL=feedback.js.map