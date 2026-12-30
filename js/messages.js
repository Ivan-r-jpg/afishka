const NATIVE_MESSAGES = {
    valueMissing: (field) => {
        if (field.type === 'radio' && field.name === 'rating') {
            return 'Оберіть оцінку';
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
        if (field.tagName === 'SELECT') {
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
    patternMismatch: (field) => field.dataset.patternMessage || 'Введіть значення у правильному форматі',
    tooShort: (field) => `Введіть щонайменше ${field.minLength} символів`,
    tooLong: (field) => `Введіть не більше ${field.maxLength} символів`,
    rangeUnderflow: (field) => `Значення має бути не менше ${field.min}`,
    rangeOverflow: (field) => `Значення має бути не більше ${field.max}`,
    stepMismatch: (field) => `Значення має відповідати кроку ${field.step}`,
    badInput: () => 'Введіть коректне число',
};
export function getNativeMessage(field) {
    const failedKey = Object.keys(NATIVE_MESSAGES).find((key) => field.validity[key]);
    return failedKey === undefined ? '' : NATIVE_MESSAGES[failedKey](field);
}
//# sourceMappingURL=messages.js.map