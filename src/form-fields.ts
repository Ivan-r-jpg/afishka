export type FormField =
  | HTMLInputElement
  | HTMLSelectElement
  | HTMLTextAreaElement;

export function isFormField(element: unknown): element is FormField {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  );
}

export function isValidatableField(element: unknown): element is FormField {
  if (!isFormField(element) || element.name === '' || element.disabled) {
    return false;
  }

  if (element instanceof HTMLInputElement) {
    return (
      element.type !== 'hidden' &&
      element.type !== 'submit' &&
      element.type !== 'reset' &&
      element.type !== 'button'
    );
  }

  return true;
}

export function getFields(form: HTMLFormElement): FormField[] {
  return Array.from(form.elements).filter(isFormField);
}