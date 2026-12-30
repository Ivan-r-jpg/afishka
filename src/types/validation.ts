import type { EventItem } from './event.js';

export interface ValidationContext {
  items?: readonly EventItem[];
  currentId?: number | string | null;
  today?: string;
  values?: Readonly<Record<string, string>>;
  availableSeats?: number | null;
}

export type Validator = (value: string, context: ValidationContext) => string;