const DEFAULT_POSTER = 'images/event1-L.png';
export function normalizeText(value) {
    return String(value ?? '')
        .trim()
        .replace(/\s+/g, ' ');
}
function parseOptionalNumber(rawValue) {
    const trimmed = String(rawValue ?? '').trim();
    return trimmed === '' ? null : Number(trimmed);
}
function resolveEventId(rawId, existingItem) {
    const trimmed = String(rawId ?? '').trim();
    if (trimmed !== '') {
        const asNumber = Number(trimmed);
        return Number.isNaN(asNumber) ? trimmed : asNumber;
    }
    if (existingItem?.eventId !== undefined) {
        return existingItem.eventId;
    }
    return crypto.randomUUID();
}
export function formDataToItem(formData, existingItem = null) {
    const title = normalizeText(formData.get('title'));
    const rawPoster = formData.get('poster');
    const hasUploadedPoster = rawPoster instanceof File && rawPoster.size > 0;
    return {
        eventId: resolveEventId(formData.get('eventId'), existingItem),
        eventCode: normalizeText(formData.get('eventCode')),
        title,
        category: normalizeText(formData.get('category')),
        poster: hasUploadedPoster
            ? URL.createObjectURL(rawPoster)
            : (existingItem?.poster ?? DEFAULT_POSTER),
        imageAlt: existingItem?.imageAlt ?? title,
        description: normalizeText(formData.get('description')),
        admission: Number(formData.get('ticketPrice')) === 0
            ? { admission: 'free' }
            : { admission: 'paid', price: Number(formData.get('ticketPrice')) },
        availableSeats: parseOptionalNumber(formData.get('availableSeats')),
        eventDate: normalizeText(formData.get('eventDate')),
        startTime: normalizeText(formData.get('startTime')),
        endTime: normalizeText(formData.get('endTime')),
        location: normalizeText(formData.get('location')),
        inStock: formData.has('inStock'),
        schedule: existingItem?.schedule ?? [],
    };
}
export function fillForm(form, item) {
    for (const [name, value] of Object.entries(item)) {
        const field = form.elements.namedItem(name);
        if (field === null) {
            continue;
        }
        if (field instanceof RadioNodeList) {
            field.value = value === null || value === undefined ? '' : String(value);
            continue;
        }
        if (field.type === 'file') {
            continue;
        }
        if (field.type === 'checkbox') {
            field.checked = Boolean(value);
            continue;
        }
        field.value = value === null || value === undefined ? '' : String(value);
    }
    const priceField = form.elements.namedItem('ticketPrice');
    if (priceField && item.admission) {
        priceField.value =
            item.admission.admission === 'free' ? '0' : String(item.admission.price);
    }
}
//# sourceMappingURL=form-data.js.map