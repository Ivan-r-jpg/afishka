export async function loadDetails(service, id, signal) {
    const [eventResult, availabilityResult] = await Promise.allSettled([
        service.getEvent(id, signal),
        service.getAvailability(id, signal),
    ]);
    if (eventResult.status === 'rejected') {
        throw eventResult.reason;
    }
    const event = eventResult.value;
    const sameCityEvents = await service.getEventsByLocation(event.location, signal);
    return {
        event,
        availability: availabilityResult.status === 'fulfilled'
            ? availabilityResult.value
            : null,
        related: sameCityEvents
            .filter((other) => String(other.eventId) !== String(event.eventId))
            .slice(0, 3),
    };
}
//# sourceMappingURL=details-loader.js.map