import { lookupItem } from './collection.js';
import { EVENTS } from './data.js';
import { requireElement } from './dom.js';
import { setupFormValidation } from './form-validation.js';
import { FEEDBACK_RULES } from './validators.js';
function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
const reviewForm = requireElement('#review-form', HTMLFormElement);
const errorSummary = requireElement('#review-error-summary', HTMLDivElement);
const successEl = requireElement('#review-success', HTMLParagraphElement);
const lookupResult = lookupItem(EVENTS, readItemId(window.location.search));
const availableSeats = lookupResult.status === 'found' ? lookupResult.item.availableSeats : null;
setupFormValidation(reviewForm, {
    rules: FEEDBACK_RULES,
    summaryEl: errorSummary,
    getContext: () => ({
        availableSeats,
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