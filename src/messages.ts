import type { FormField } from './form-fields.js';

type ValidityKey =
  | 'valueMissing'
  | 'typeMismatch'
  | 'patternMismatch'
  | 'tooShort'
  | 'tooLong'
  | 'rangeUnderflow'
  | 'rangeOverflow'
  | 'stepMismatch'
  | 'badInput';

const VALIDITY_KEYS: readonly ValidityKey[] = [
  'valueMissing',
  'typeMismatch',
  'patternMismatch',
  'tooShort',
  'tooLong',
  'rangeUnderflow',
  'rangeOverflow',
  'stepMismatch',
  'badInput',
];

const NATIVE_MESSAGES: Record<ValidityKey, (field: FormField) => string> = {
  valueMissing: (field) => {
    if (field.type === 'radio' && field.name === 'rating') {
      return 'Оберіть оцінку';
    }
    if (field.type === 'radio' && field.name === 'admission') {
      return 'Оберіть тип входу';
    }
    if (field.type === 'checkbox') {
      if (field.name === 'consent') {
        return 'Підтвердьте згоду з правилами публікації відгуків';
      }
      if (field.name === 'agreement') {
        return 'Підтвердьте згоду з умовами публікації події';
      }
      return 'Позначте цей прапорець';
    }
    if (field instanceof HTMLSelectElement) {
      return 'Оберіть значення зі списку';
    }
    return 'Заповніть це поле';
  },
  typeMismatch: (field) => {
    if (field.type === 'email') {
      return 'Введіть адресу у форматі name@example.com';
    }
    if (field.type === 'url') {
      return 'Введіть коректне посилання (наприклад, https://example.com)';
    }
    return 'Введіть значення у правильному форматі';
  },
  patternMismatch: (field) =>
    field.dataset.patternMessage || 'Введіть значення у правильному форматі',
  tooShort: (field) =>
    !(field instanceof HTMLSelectElement)
      ? `Введіть щонайменше ${field.minLength} символів`
      : 'Значення занадто коротке',
  tooLong: (field) =>
    !(field instanceof HTMLSelectElement)
      ? `Введіть не більше ${field.maxLength} символів`
      : 'Значення занадто довге',
  rangeUnderflow: (field) =>
    field instanceof HTMLInputElement
      ? `Значення має бути не менше ${field.min}`
      : 'Значення менше допустимого',
  rangeOverflow: (field) =>
    field instanceof HTMLInputElement
      ? `Значення має бути не більше ${field.max}`
      : 'Значення більше допустимого',
  stepMismatch: (field) =>
    field instanceof HTMLInputElement
      ? `Значення має відповідати кроку ${field.step}`
      : 'Значення не відповідає допустимому кроку',
  badInput: () => 'Введіть коректне число',
};

export function getNativeMessage(field: FormField): string {
  const failedKey = VALIDITY_KEYS.find((key) => field.validity[key]);
  return failedKey === undefined ? '' : NATIVE_MESSAGES[failedKey](field);
}