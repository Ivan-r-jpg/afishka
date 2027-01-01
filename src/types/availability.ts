export interface AvailabilityInfo {
  readonly eventId: number | string;
  availableSeats: number | null;
  totalSeats: number | null;
  updatedAt: string;
}