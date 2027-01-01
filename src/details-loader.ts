import type { EventService } from './event-service.js';
import type { AvailabilityInfo } from './types/availability.js';
import type { EventItem } from './types/event.js';

export interface DetailsData {
  event: EventItem;
  availability: AvailabilityInfo | null;
  related: readonly EventItem[];
}

export async function loadDetails(
  service: EventService,
  id: string,
  signal?: AbortSignal,
): Promise<DetailsData> {
  const [eventResult, availabilityResult] = await Promise.allSettled([
    service.getEvent(id, signal),
    service.getAvailability(id, signal),
  ]);

  if (eventResult.status === 'rejected') {
    throw eventResult.reason;
  }

  const event = eventResult.value;
  const sameCityEvents = await service.getEventsByLocation(
    event.location,
    signal,
  );

  return {
    event,
    availability:
      availabilityResult.status === 'fulfilled'
        ? availabilityResult.value
        : null,
    related: sameCityEvents
      .filter((other) => String(other.eventId) !== String(event.eventId))
      .slice(0, 3),
  };
}