import { setupFormValidation } from './form-validation.js';
import { FEEDBACK_RULES } from './validators.js';
export function setupFeedbackForm(elements, getAvailableSeats) {
    const { form, errorSummary, successEl } = elements;
    setupFormValidation(form, {
        rules: FEEDBACK_RULES,
        summaryEl: errorSummary,
        getContext: () => ({
            availableSeats: getAvailableSeats(),
        }),
        onSuccess: () => {
            form.reset();
            successEl.textContent =
                'Дякуємо! Ваш відгук успішно надіслано та збережено для перевірки.';
            successEl.hidden = false;
        },
        onReset: () => {
            successEl.hidden = true;
            successEl.textContent = '';
        },
    });
}
//# sourceMappingURL=feedback.js.map