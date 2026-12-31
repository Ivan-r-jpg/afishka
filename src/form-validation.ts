import { getFields, isFormField, isValidatableField } from './form-fields.js';
import type { FormField } from './form-fields.js';
import { getNativeMessage } from './messages.js';
import type { ValidationContext, Validator } from './types/validation.js';

export type ValidationRules = Readonly<
  Record<string, readonly Validator[] | undefined>
>;
export type RuleMap = ReadonlyMap<string, readonly Validator[]>;

export interface FormError {
  field: FormField;
  targetId: string;
  label: string;
  message: string;
}

export interface FormValidationOptions {
  rules?: ValidationRules;
  getContext?: () => ValidationContext;
  summaryEl?: HTMLElement | null;
  dependencies?: Readonly<Record<string, readonly string[] | undefined>>;
  onSuccess?: (formData: FormData) => void;
  onReset?: (event: Event) => void;
}

export function createRuleMap(rules: ValidationRules): RuleMap {
  const map = new Map<string, readonly Validator[]>();
  for (const [key, validators] of Object.entries(rules)) {
    if (validators !== undefined) {
      map.set(key, validators);
    }
  }
  return map;
}

export function getRules(ruleMap: RuleMap, name: string): readonly Validator[] {
  return ruleMap.get(name) ?? [];
}

function getErrorContainer(field: FormField): HTMLElement {
  if (field.type === 'radio') {
    return field.closest('fieldset') ?? field;
  }
  return field;
}

function getErrorElement(field: FormField): HTMLElement | null {
  const container = getErrorContainer(field);
  const describedBy = container.getAttribute('aria-describedby');
  if (describedBy === null || describedBy.trim() === '') {
    return null;
  }

  const ids = describedBy.trim().split(/\s+/);
  for (let i = ids.length - 1; i >= 0; i -= 1) {
    const id = ids[i];
    if (id === undefined) {
      continue;
    }
    const el = document.getElementById(id);
    if (el !== null && el.classList.contains('form__error')) {
      return el;
    }
  }
  return null;
}

function hasShownError(field: FormField): boolean {
  const container = getErrorContainer(field);
  return container.getAttribute('aria-invalid') === 'true';
}

function getFieldLabel(field: FormField): string {
  if (field.type === 'radio') {
    const legend = field.closest('fieldset')?.querySelector('legend');
    return legend !== null && legend !== undefined
      ? (legend.textContent ?? '').replace(/:$/, '').trim()
      : field.name;
  }

  if (field.id !== '') {
    const label = document.querySelector(
      `label[for="${CSS.escape(field.id)}"]`,
    );
    if (label !== null) {
      return (label.textContent ?? '').replace(/:$/, '').trim();
    }
  }

  return field.name;
}

function getFormValues(form: HTMLFormElement): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of new FormData(form).entries()) {
    values[key] = typeof value === 'string' ? value : value.name;
  }
  return values;
}

export function validateField(
  field: FormField,
  ruleMap: RuleMap = new Map(),
  context: ValidationContext = {},
): string {
  field.setCustomValidity('');

  const nativeMessage = getNativeMessage(field);
  if (nativeMessage !== '') {
    return nativeMessage;
  }

  const fieldRules = getRules(ruleMap, field.name);
  for (const rule of fieldRules) {
    const message = rule(field.value, context);
    if (message !== '') {
      field.setCustomValidity(message);
      return message;
    }
  }

  return '';
}

export function showFieldError(field: FormField, message: string): void {
  const container = getErrorContainer(field);
  const errorEl = getErrorElement(field);

  container.setAttribute('aria-invalid', 'true');
  if (errorEl !== null) {
    errorEl.textContent = message;
  }
}

export function clearFieldError(field: FormField): void {
  const container = getErrorContainer(field);
  const errorEl = getErrorElement(field);

  container.removeAttribute('aria-invalid');
  if (errorEl !== null) {
    errorEl.textContent = '';
  }
}

export function showErrorByFieldName(
  form: HTMLFormElement,
  fieldName: string,
  message: string,
): void {
  const target = form.elements.namedItem(fieldName);
  if (isFormField(target)) {
    showFieldError(target, message);
    target.focus();
    return;
  }

  if (target instanceof RadioNodeList) {
    const first = target.item(0);
    if (isFormField(first)) {
      showFieldError(first, message);
      first.focus();
    }
  }
}

export function clearFormErrors(
  form: HTMLFormElement,
  summaryEl: HTMLElement | null = null,
): void {
  const seenRadioGroups = new Set<string>();

  for (const element of getFields(form)) {
    if (
      element instanceof HTMLInputElement &&
      (element.type === 'hidden' ||
        element.type === 'submit' ||
        element.type === 'reset' ||
        element.type === 'button')
    ) {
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

  if (summaryEl !== null) {
    summaryEl.hidden = true;
    summaryEl.replaceChildren();
  }
}

export function renderErrorSummary(
  errors: readonly FormError[],
  summaryEl: HTMLElement | null,
): void {
  if (summaryEl === null) {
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

export function validateForm(
  form: HTMLFormElement,
  ruleMap: RuleMap = new Map(),
  baseContext: ValidationContext = {},
): FormError[] {
  const context: ValidationContext = {
    ...baseContext,
    values: getFormValues(form),
  };
  const errors: FormError[] = [];
  const seenRadioGroups = new Set<string>();

  for (const element of getFields(form)) {
    if (!isValidatableField(element)) {
      continue;
    }

    if (element.type === 'radio') {
      if (seenRadioGroups.has(element.name)) {
        continue;
      }
      seenRadioGroups.add(element.name);
    }

    const message = validateField(element, ruleMap, context);
    if (message !== '') {
      showFieldError(element, message);
      const container = getErrorContainer(element);
      errors.push({
        field: element,
        targetId: container.id !== '' ? container.id : element.id,
        label: getFieldLabel(element),
        message,
      });
    } else {
      clearFieldError(element);
    }
  }

  return errors;
}

export function setupFormValidation(
  form: HTMLFormElement,
  options: FormValidationOptions,
): void {
  const {
    rules = {},
    getContext = () => ({}),
    summaryEl = null,
    dependencies = {},
    onSuccess,
    onReset,
  } = options;

  const ruleMap = createRuleMap(rules);
  const dependencyMap = new Map<string, readonly string[]>();
  for (const [key, deps] of Object.entries(dependencies)) {
    if (deps !== undefined) {
      dependencyMap.set(key, deps);
    }
  }

  form.noValidate = true;

  function checkSingleField(field: FormField): void {
    const context: ValidationContext = {
      ...getContext(),
      values: getFormValues(form),
    };
    const message = validateField(field, ruleMap, context);

    if (message !== '') {
      showFieldError(field, message);
    } else {
      clearFieldError(field);
    }
  }

  function checkDependentFields(sourceName: string): void {
    const dependentNames = dependencyMap.get(sourceName) ?? [];
    for (const depName of dependentNames) {
      const depField = form.elements.namedItem(depName);
      if (isValidatableField(depField) && hasShownError(depField)) {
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
    const isInstantControl =
      field instanceof HTMLSelectElement ||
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
    const errors = validateForm(form, ruleMap, getContext());
    renderErrorSummary(errors, summaryEl);

    if (errors.length === 0 && onSuccess !== undefined) {
      onSuccess(new FormData(form));
    }
  });

  form.addEventListener('reset', (event) => {
    clearFormErrors(form, summaryEl);
    if (onReset !== undefined) {
      onReset(event);
    }
  });
}