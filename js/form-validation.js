import { getNativeMessage } from './messages.js';
function getErrorContainer(field) {
    if (field.type === 'radio') {
        const fieldset = field.closest('fieldset');
        return fieldset ?? field;
    }
    return field;
}
function getErrorElement(field) {
    const container = getErrorContainer(field);
    const describedBy = container.getAttribute('aria-describedby');
    if (!describedBy) {
        return null;
    }
    const ids = describedBy.trim().split(/\s+/);
    for (let i = ids.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(ids[i]);
        if (el !== null && el.classList.contains('form__error')) {
            return el;
        }
    }
    return null;
}
function hasShownError(field) {
    const container = getErrorContainer(field);
    return container.getAttribute('aria-invalid') === 'true';
}
function getFieldLabel(field) {
    if (field.type === 'radio') {
        const legend = field.closest('fieldset')?.querySelector('legend');
        return legend ? legend.textContent.replace(/:$/, '').trim() : field.name;
    }
    if (field.id) {
        const label = document.querySelector(`label[for="${CSS.escape(field.id)}"]`);
        if (label) {
            return label.textContent.replace(/:$/, '').trim();
        }
    }
    return field.name;
}
function getFormValues(form) {
    const values = {};
    for (const [key, value] of new FormData(form).entries()) {
        values[key] = typeof value === 'string' ? value : value.name;
    }
    return values;
}
function isValidatableField(element) {
    if (!element || !element.name) {
        return false;
    }
    const tag = element.tagName;
    if (tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
        return false;
    }
    return (element.type !== 'hidden' &&
        element.type !== 'submit' &&
        element.type !== 'reset' &&
        element.type !== 'button');
}
export function validateField(field, rules = {}, context = {}) {
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    const fieldRules = rules[field.name] ?? [];
    for (const rule of fieldRules) {
        const message = rule(field.value, context);
        if (message !== '') {
            field.setCustomValidity(message);
            return message;
        }
    }
    return '';
}
export function showFieldError(field, message) {
    const container = getErrorContainer(field);
    const errorEl = getErrorElement(field);
    container.setAttribute('aria-invalid', 'true');
    if (errorEl !== null) {
        errorEl.textContent = message;
    }
}
export function clearFieldError(field) {
    const container = getErrorContainer(field);
    const errorEl = getErrorElement(field);
    container.removeAttribute('aria-invalid');
    if (errorEl !== null) {
        errorEl.textContent = '';
    }
}
export function clearFormErrors(form, summaryEl) {
    const seenRadioGroups = new Set();
    for (const element of form.elements) {
        if (!isValidatableField(element)) {
            continue;
        }
        if (element.type === 'radio') {
            if (seenRadioGroups.has(element.name)) {
                continue;
            }
            seenRadioGroups.add(element.name);
        }
        element.setCustomValidity('');
        clearFieldError(element);
    }
    if (summaryEl) {
        summaryEl.hidden = true;
        summaryEl.replaceChildren();
    }
}
export function renderErrorSummary(errors, summaryEl) {
    if (!summaryEl) {
        return;
    }
    if (errors.length === 0) {
        summaryEl.hidden = true;
        summaryEl.replaceChildren();
        return;
    }
    const title = document.createElement('h3');
    title.className = 'error-summary__title';
    title.textContent = `У формі є помилки: ${errors.length}`;
    const list = document.createElement('ul');
    list.className = 'error-summary__list';
    for (const error of errors) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${error.targetId}`;
        link.textContent = `${error.label}: ${error.message}`;
        item.append(link);
        list.append(item);
    }
    summaryEl.replaceChildren(title, list);
    summaryEl.hidden = false;
    summaryEl.focus();
}
export function validateForm(form, rules = {}, baseContext = {}) {
    const context = { ...baseContext, values: getFormValues(form) };
    const errors = [];
    const seenRadioGroups = new Set();
    for (const element of form.elements) {
        if (!isValidatableField(element)) {
            continue;
        }
        if (element.type === 'radio') {
            if (seenRadioGroups.has(element.name)) {
                continue;
            }
            seenRadioGroups.add(element.name);
        }
        const message = validateField(element, rules, context);
        if (message !== '') {
            showFieldError(element, message);
            const container = getErrorContainer(element);
            errors.push({
                field: element,
                targetId: container.id || element.id,
                label: getFieldLabel(element),
                message,
            });
        }
        else {
            clearFieldError(element);
        }
    }
    return errors;
}
export function setupFormValidation(form, options) {
    const { rules = {}, getContext = () => ({}), summaryEl = null, dependencies = {}, onSuccess, onReset, } = options;
    form.noValidate = true;
    function checkSingleField(field) {
        const context = { ...getContext(), values: getFormValues(form) };
        const message = validateField(field, rules, context);
        if (message !== '') {
            showFieldError(field, message);
        }
        else {
            clearFieldError(field);
        }
    }
    function checkDependentFields(sourceName) {
        const dependentNames = dependencies[sourceName] ?? [];
        for (const depName of dependentNames) {
            const depField = form.elements.namedItem(depName);
            if (depField && hasShownError(depField)) {
                checkSingleField(depField);
            }
        }
    }
    form.addEventListener('focusout', (event) => {
        const field = event.target;
        if (!isValidatableField(field) || field.type === 'radio') {
            return;
        }
        checkSingleField(field);
        checkDependentFields(field.name);
    });
    form.addEventListener('input', (event) => {
        const field = event.target;
        if (!isValidatableField(field)) {
            return;
        }
        if (hasShownError(field)) {
            checkSingleField(field);
        }
        checkDependentFields(field.name);
    });
    form.addEventListener('change', (event) => {
        const field = event.target;
        if (!isValidatableField(field)) {
            return;
        }
        const isInstantControl = field.tagName === 'SELECT' ||
            field.type === 'checkbox' ||
            field.type === 'radio' ||
            field.type === 'date' ||
            field.type === 'time';
        if (isInstantControl || hasShownError(field)) {
            checkSingleField(field);
        }
        checkDependentFields(field.name);
    });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const errors = validateForm(form, rules, getContext());
        renderErrorSummary(errors, summaryEl);
        if (errors.length === 0 && typeof onSuccess === 'function') {
            onSuccess(new FormData(form));
        }
    });
    form.addEventListener('reset', (event) => {
        clearFormErrors(form, summaryEl);
        if (typeof onReset === 'function') {
            onReset(event);
        }
    });
}
//# sourceMappingURL=form-validation.js.map