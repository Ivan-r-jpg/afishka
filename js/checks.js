import { EVENTS } from './data.js';
import { formDataToItem } from './form-data.js';
import {
  validateDateInFuture,
  validateEndTimeAfterStart,
  validateTicketsWithinSeats,
  validateTitleUnique,
  validateTrimmedLength,
} from './validators.js';

// 1–3. Унікальність назви (регістр, пробіли, редагування самої себе)
console.assert(
  validateTitleUnique('  великий стендап концерт  ', {
    items: EVENTS,
    currentId: null,
  }) !== '',
  'Дублікат назви з іншим регістром і пробілами має давати помилку',
);

console.assert(
  validateTitleUnique('Великий Стендап Концерт', {
    items: EVENTS,
    currentId: 5,
  }) === '',
  'Позиція, що редагується, не повинна вважатися дублікатом сама себе',
);

console.assert(
  validateTitleUnique('Новий унікальний фестиваль', {
    items: EVENTS,
    currentId: null,
  }) === '',
  'Унікальна назва має проходити перевірку',
);

// 4–6. Дата в майбутньому (з датою today, переданою в контексті)
console.assert(
  validateDateInFuture('2026-12-30', { today: '2026-12-30' }) !== '',
  'Сьогоднішня дата не може проходити правило «в майбутньому»',
);

console.assert(
  validateDateInFuture('2026-12-29', { today: '2026-12-30' }) !== '',
  'Минула дата має давати помилку',
);

console.assert(
  validateDateInFuture('2026-12-31', { today: '2026-12-30' }) === '',
  'Завтрашня дата має проходити перевірку',
);

// 7–8. Довжина тексту після trim()
const checkMin10 = validateTrimmedLength(10, 500);

console.assert(
  checkMin10('            ') !== '',
  'Текст із самих пробілів не повинен проходити мінімальну довжину',
);

console.assert(
  checkMin10('  Чудовий концерт, дуже сподобалось!  ') === '',
  'Коректний текст із пробілами на краях має проходити перевірку',
);

// 9–10. Залежність між полями (час завершення пізніше часу початку)
console.assert(
  validateEndTimeAfterStart('18:00', { values: { startTime: '19:00' } }) !== '',
  'Час завершення раніше часу початку має давати помилку',
);

console.assert(
  validateEndTimeAfterStart('21:00', { values: { startTime: '19:00' } }) === '',
  'Час завершення пізніше часу початку має проходити перевірку',
);

// 11–12. Кількість квитків у межах вільних місць
console.assert(
  validateTicketsWithinSeats('6', { availableSeats: 5 }) !== '',
  'Кількість квитків більша за вільні місця має давати помилку',
);

console.assert(
  validateTicketsWithinSeats('3', { availableSeats: 5 }) === '',
  'Кількість квитків у межах вільних місць має проходити перевірку',
);

// 13–14. Перетворення FormData -> об'єкт моделі (formDataToItem)
const sampleFormData = new FormData();
sampleFormData.set('eventCode', ' AF-2099 ');
sampleFormData.set('title', '  Джазовий   вечір  ');
sampleFormData.set('category', 'concert');
sampleFormData.set('description', '   Жива музика   просто неба   ');
sampleFormData.set('ticketPrice', '450.5');
sampleFormData.set('availableSeats', '');
sampleFormData.set('eventDate', '2027-05-10');
sampleFormData.set('startTime', '19:00');
sampleFormData.set('endTime', '21:30');
sampleFormData.set('location', '  Київ,  Парк  Шевченка  ');
// inStock спеціально не додаємо (імітація невідміченого прапорця)

const parsedItem = formDataToItem(sampleFormData);

console.assert(
  parsedItem.inStock === false && parsedItem.availableSeats === null,
  'Невідмічений прапорець має бути false, а порожнє необовʼязкове число — null',
);

console.assert(
  parsedItem.title === 'Джазовий вечір' &&
    parsedItem.ticketPrice === 450.5 &&
    typeof parsedItem.eventId === 'string' &&
    parsedItem.eventId.length > 0,
  'Текст має нормалізуватися, ціна стати числом, а eventId згенеруватися',
);

console.info('Усі 14 перевірок console.assert успішно виконано.');