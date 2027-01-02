import {
  HttpError,
  NetworkError,
  NotFoundError,
  ParseError,
  isTimeoutError,
} from './errors.js';

export type LoadState<T> =
  | { readonly status: 'loading' }
  | { readonly status: 'success'; readonly data: T }
  | { readonly status: 'empty' }
  | {
      readonly status: 'error';
      readonly message: string;
      readonly canRetry: boolean;
    };

export interface ErrorInfo {
  readonly message: string;
  readonly canRetry: boolean;
}

export function describeError(error: unknown): ErrorInfo {
  if (error instanceof NotFoundError) {
    return { message: 'Позицію не знайдено', canRetry: false };
  }

  if (error instanceof NetworkError) {
    return {
      message: 'Немає з’єднання із сервером. Перевірте мережу.',
      canRetry: true,
    };
  }

  if (isTimeoutError(error)) {
    return { message: 'Сервер не відповідає.', canRetry: true };
  }

  if (error instanceof HttpError) {
    if (error.status >= 500) {
      return { message: 'Сервер тимчасово недоступний.', canRetry: true };
    }
    if (error.status === 429) {
      return {
        message: 'Забагато запитів до сервера. Спробуйте трохи пізніше.',
        canRetry: true,
      };
    }
    return { message: 'Некоректний запит до сервера.', canRetry: false };
  }

  if (error instanceof ParseError) {
    return { message: 'Сервер повернув некоректні дані.', canRetry: false };
  }

  return { message: 'Не вдалося завантажити дані.', canRetry: true };
}

export function toListState<T>(items: readonly T[]): LoadState<readonly T[]> {
  if (items.length === 0) {
    return { status: 'empty' };
  }

  return { status: 'success', data: items };
}

export function toErrorState(error: unknown): LoadState<never> {
  const { message, canRetry } = describeError(error);
  return { status: 'error', message, canRetry };
}