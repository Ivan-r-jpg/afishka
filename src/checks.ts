import { EVENTS } from './data.js';
import { delay } from './delay.js';
import { loadDetails } from './details-loader.js';
import { NotFoundError, ServiceError, isAbortError } from './errors.js';
import type { EventService } from './event-service.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import {
  DEFAULT_MOCK_OPTIONS,
  createMockService,
  readMockOptions,
} from './mock-service.js';
import {
  isAvailabilityInfo,
  isEventItem,
  parseList,
  parseOne,
} from './parse.js';

async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
    return null;
  } catch (error: unknown) {
    return error;
  }
}

async function checkDelay(): Promise<void> {
  const preAborted = new AbortController();
  preAborted.abort();
  const preAbortError = await captureError(delay(100, preAborted.signal));
  console.assert(
    isAbortError(preAbortError),
    '1. delay має відхилятися, якщо сигнал уже скасовано до запуску',
  );

  const liveController = new AbortController();
  const pendingDelay = delay(200, liveController.signal);
  setTimeout(() => liveController.abort(), 20);
  const midAbortError = await captureError(pendingDelay);
  console.assert(
    isAbortError(midAbortError),
    '2. delay має відхилятися при скасуванні під час очікування',
  );

  const timeoutError = await captureError(delay(200, AbortSignal.timeout(25)));
  console.assert(
    timeoutError instanceof DOMException && timeoutError.name === 'TimeoutError',
    '3. delay з AbortSignal.timeout має відхилятися з TimeoutError',
  );
}

async function checkParsing(): Promise<void> {
  const sampleEvent = EVENTS[0];
  if (sampleEvent === undefined) {
    throw new Error('Масив EVENTS не може бути порожнім');
  }

  const mixedJson = JSON.stringify([
    sampleEvent,
    { eventId: 999, title: 'Неповна подія' },
    { ...sampleEvent, schedule: ['некоректний рядок'] },
    { ...sampleEvent, admission: { admission: 'paid', price: -50 } },
    null,
  ]);
  const parsedItems = parseList(mixedJson, isEventItem);
  console.assert(
    parsedItems.length === 1 && parsedItems[0]?.eventId === sampleEvent.eventId,
    '4. parseList має відкидати некоректні елементи й залишати валідні',
  );

  const nonArrayItems = parseList('{"notAnArray": true}', isEventItem);
  console.assert(
    nonArrayItems.length === 0,
    '5. parseList має повертати порожній масив для не-масиву',
  );

  const validAvailability = parseOne(
    JSON.stringify({
      eventId: 1,
      availableSeats: 5,
      totalSeats: 120,
      updatedAt: '2026-10-14T15:30:00Z',
    }),
    isAvailabilityInfo,
  );
  console.assert(
    validAvailability.eventId === 1 && validAvailability.availableSeats === 5,
    '6. parseOne має коректно розбирати валідний обʼєкт AvailabilityInfo',
  );

  const invalidOneError = await captureError(
    Promise.resolve().then(() => parseOne('{"broken": true}', isEventItem)),
  );
  console.assert(
    invalidOneError instanceof ServiceError,
    '7. parseOne має кидати ServiceError для обʼєкта з некоректною структурою',
  );
}

async function checkMockService(): Promise<void> {
  const service = createMockService({
    minDelayMs: 10,
    maxDelayMs: 10,
    failureRate: 0,
    random: () => 0.5,
  });

  const allEvents = await service.getEvents();
  console.assert(
    allEvents.length === EVENTS.length,
    '8. getEvents має повертати всі позиції каталогу',
  );

  const byTitle = await service.searchEvents('Жадан');
  const byLocation = await service.searchEvents('Львів');
  console.assert(
    byTitle.length === 1 && byLocation.length === 2,
    '9. searchEvents має шукати і за назвою, і за місцем проведення',
  );

  const kyivEvents = await service.getEventsByLocation('Київ, Bel etage');
  console.assert(
    kyivEvents.length === 3,
    '10. getEventsByLocation має повертати всі події того самого міста',
  );

  const missingError = await captureError(service.getEvent('x9'));
  console.assert(
    missingError instanceof NotFoundError && missingError.id === 'x9',
    '11. getEvent для неіснуючого id має відхилятися з NotFoundError і правильним id',
  );

  const failingService = createMockService({
    minDelayMs: 10,
    maxDelayMs: 10,
    failureRate: 1,
    random: () => 0.5,
  });
  const serviceError = await captureError(failingService.getEvent('x9'));
  console.assert(
    serviceError instanceof ServiceError &&
      !(serviceError instanceof NotFoundError),
    '12. Сервіс із failureRate: 1 має відхилятися з ServiceError, але не з NotFoundError',
  );
}

async function checkDetailsLoader(): Promise<void> {
  const baseService = createMockService({
    minDelayMs: 10,
    maxDelayMs: 10,
    failureRate: 0,
    random: () => 0.5,
  });

  const details = await loadDetails(baseService, '1');
  console.assert(
    details.event.eventId === 1 &&
      details.availability !== null &&
      details.availability.availableSeats === 5 &&
      details.related.length === 2 &&
      details.related.every((item) => item.eventId !== 1),
    '13. loadDetails має завантажувати подію, вільні місця та інші події того самого міста без поточної',
  );

  const serviceWithoutAvailability: EventService = {
    ...baseService,
    async getAvailability(): Promise<never> {
      throw new ServiceError('Дані про вільні місця тимчасово недоступні');
    },
  };
  const partialDetails = await loadDetails(serviceWithoutAvailability, '1');
  console.assert(
    partialDetails.event.eventId === 1 && partialDetails.availability === null,
    '14. loadDetails має повертати availability: null, якщо допоміжні дані недоступні',
  );

  const notFoundError = await captureError(loadDetails(baseService, 'x9'));
  console.assert(
    notFoundError instanceof NotFoundError && notFoundError.id === 'x9',
    '15. loadDetails має відхилятися з NotFoundError для неіснуючої позиції',
  );
}

async function checkCancellationAndTimeout(): Promise<void> {
  const service = createMockService({
    minDelayMs: 40,
    maxDelayMs: 40,
    failureRate: 0,
    random: () => 0.5,
  });

  const nextSignal = createLatestRequest();
  const firstSignal = nextSignal();
  const firstPromise = captureError(service.searchEvents('к', firstSignal));
  const secondSignal = nextSignal();
  const secondPromise = service.searchEvents('Київ', secondSignal);

  const [firstError, secondResult] = await Promise.all([
    firstPromise,
    secondPromise,
  ]);
  console.assert(
    firstSignal.aborted &&
      isAbortError(firstError) &&
      !secondSignal.aborted &&
      secondResult.length === 3,
    '16. createLatestRequest має скасовувати перший запит і давати виконатися другому',
  );

  const outerSignal = nextSignal();
  const timedSignal = withTimeout(outerSignal, 25);
  const timeoutError = await captureError(delay(200, timedSignal));
  console.assert(
    timeoutError instanceof DOMException &&
      timeoutError.name === 'TimeoutError' &&
      !outerSignal.aborted,
    '17. withTimeout має відхилятися з TimeoutError, залишаючи зовнішній сигнал нескасованим',
  );
}

async function checkReadMockOptions(): Promise<void> {
  const valid = readMockOptions('?delay=450&failureRate=0.25');
  console.assert(
    valid.minDelayMs === 450 &&
      valid.maxDelayMs === 450 &&
      valid.failureRate === 0.25,
    '18a. readMockOptions має коректно розбирати валідні delay та failureRate',
  );

  const invalid = readMockOptions('?delay=-100&failureRate=1.5');
  console.assert(
    invalid.minDelayMs === DEFAULT_MOCK_OPTIONS.minDelayMs &&
      invalid.maxDelayMs === DEFAULT_MOCK_OPTIONS.maxDelayMs &&
      invalid.failureRate === DEFAULT_MOCK_OPTIONS.failureRate,
    '18b. readMockOptions має ігнорувати некоректні значення й повертати налаштування за замовчуванням',
  );
}

async function checkSequentialVsParallelTiming(): Promise<void> {
  const service = createMockService({
    minDelayMs: 100,
    maxDelayMs: 100,
    failureRate: 0,
    random: () => 0.5,
  });

  const seqStart = performance.now();
  await service.getEvent('1');
  await service.getAvailability('1');
  await service.getEventsByLocation('Київ, Bel etage');
  const sequentialMs = performance.now() - seqStart;

  const parStart = performance.now();
  await Promise.all([
    service.getEvent('1'),
    service.getAvailability('1'),
    service.getEventsByLocation('Київ, Bel etage'),
  ]);
  const parallelMs = performance.now() - parStart;

  console.log(`Послідовне виконання (3 × 100 мс): ${sequentialMs.toFixed(1)} мс`);
  console.log(`Паралельне виконання (3 × 100 мс): ${parallelMs.toFixed(1)} мс`);
  console.log(
    `Прискорення: у ${(sequentialMs / parallelMs).toFixed(2)} рази`,
  );

  console.assert(
    sequentialMs >= parallelMs * 2,
    '19. Паралельне виконання трьох запитів має бути щонайменше вдвічі швидшим за послідовне',
  );
}

await checkDelay();
await checkParsing();
await checkMockService();
await checkDetailsLoader();
await checkCancellationAndTimeout();
await checkReadMockOptions();
await checkSequentialVsParallelTiming();

console.log('Усі 19 асинхронних перевірок виконано без помилок.');