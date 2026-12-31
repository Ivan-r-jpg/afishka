export function isFormField(element) {
    return (element instanceof HTMLInputElement ||
        element instanceof HTMLSelectElement ||
        element instanceof HTMLTextAreaElement);
}
export function isValidatableField(element) {
    if (!isFormField(element) || element.name === '' || element.disabled) {
        return false;
    }
    if (element instanceof HTMLInputElement) {
        return (element.type !== 'hidden' &&
            element.type !== 'submit' &&
            element.type !== 'reset' &&
            element.type !== 'button');
    }
    return true;
}
export function getFields(form) {
    return Array.from(form.elements).filter(isFormField);
}
//# sourceMappingURL=form-fields.js.map