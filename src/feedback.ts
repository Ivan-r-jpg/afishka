import { setupFormValidation } from './form-validation.js';
import { FEEDBACK_RULES } from './validators.js';

export interface FeedbackFormElements {
  form: HTMLFormElement;
  errorSummary: HTMLDivElement;
  successEl: HTMLParagraphElement;
}

export function setupFeedbackForm(
  elements: FeedbackFormElements,
  getAvailableSeats: () => number | null,
): void {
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