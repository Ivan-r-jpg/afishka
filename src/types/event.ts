export const EVENT_TYPES = [
  'concert',
  'lecture',
  'exhibition',
  'performance',
  'workshop',
  'other',
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export interface ScheduleItem {
  time: string;
  part: string;
  place: string;
}

export type Admission =
  | { admission: 'free' }
  | { admission: 'paid'; price: number };

export interface EventItem {
  readonly eventId: number | string;
  eventCode: string;
  title: string;
  category: EventType;
  poster: string;
  imageAlt: string;
  description: string;
  admission: Admission;
  availableSeats: number | null;
  eventDate: string;
  startTime: string;
  endTime: string;
  location: string;
  inStock: boolean;
  schedule: readonly ScheduleItem[];
}

export type NewEventItem = Omit<EventItem, 'eventId'>;