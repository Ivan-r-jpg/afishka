import type { AvailabilityInfo } from './types/availability.js';
import type { EventItem, EventType } from './types/event.js';

export interface EventService {
  getEvents(signal?: AbortSignal): Promise<readonly EventItem[]>;
  getEvent(id: string, signal?: AbortSignal): Promise<EventItem>;
  getEventsByCategory(
    category: EventType,
    signal?: AbortSignal,
  ): Promise<readonly EventItem[]>;
  getEventsByLocation(
    location: string,
    signal?: AbortSignal,
  ): Promise<readonly EventItem[]>;
  searchEvents(
    query: string,
    signal?: AbortSignal,
  ): Promise<readonly EventItem[]>;
  getAvailability(
    eventId: string,
    signal?: AbortSignal,
  ): Promise<AvailabilityInfo>;
}