import { normalize } from './collection.js';
export function validateTrimmedLength(min, max) {
    return (value) => {
        if (value === '') {
            return '';
        }
        const length = value.trim().length;
        if (length < min) {
            return `Введіть щонайменше ${min} символів (без урахування пробілів на краях)`;
        }
        if (max !== undefined && length > max) {
            return `Введіть не більше ${max} символів`;
        }
        return '';
    };
}
export const validateTitleUnique = (value, context) => {
    const needle = normalize(value);
    if (needle === '') {
        return '';
    }
    const currentId = context.currentId !== undefined && context.currentId !== null
        ? String(context.currentId)
        : null;
    const duplicate = (context.items ?? []).some((item) => String(item.eventId) !== currentId && normalize(item.title) === needle);
    return duplicate ? 'Подія з такою назвою вже є в каталозі' : '';
};
export const validateDateInFuture = (value, context) => {
    if (value === '' || !context.today) {
        return '';
    }
    return value <= context.today
        ? 'Дата проведення має бути в майбутньому (пізніше сьогоднішньої)'
        : '';
};
export const validateEndTimeAfterStart = (value, context) => {
    const startTime = context.values?.startTime ?? '';
    if (value === '' || startTime === '') {
        return '';
    }
    return value <= startTime
        ? 'Час завершення має бути пізніше часу початку'
        : '';
};
export const validateTicketsWithinSeats = (value, context) => {
    if (value === '') {
        return '';
    }
    const seats = context.availableSeats;
    if (typeof seats !== 'number') {
        return '';
    }
    if (seats === 0) {
        return 'На жаль, вільних місць на цю подію немає';
    }
    return Number(value) > seats
        ? `Не може перевищувати кількість вільних місць (${seats})`
        : '';
};
export const ADMIN_RULES = {
    title: [validateTrimmedLength(5, 100), validateTitleUnique],
    description: [validateTrimmedLength(20, 1000)],
    location: [validateTrimmedLength(5, 120)],
    eventDate: [validateDateInFuture],
    endTime: [validateEndTimeAfterStart],
};
export const FEEDBACK_RULES = {
    userName: [validateTrimmedLength(3, 50)],
    ticketCount: [validateTicketsWithinSeats],
    review: [validateTrimmedLength(10, 500)],
};
//# sourceMappingURL=validators.js.map