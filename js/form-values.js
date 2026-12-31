export function readText(data, name) {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
}
export function normalizeText(value) {
    return value.trim().replace(/\s+/g, ' ');
}
export function parseOptionalNumber(rawValue) {
    const trimmed = rawValue.trim();
    if (trimmed === '') {
        return null;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
}
//# sourceMappingURL=form-values.js.map