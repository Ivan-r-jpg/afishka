export function readText(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}

export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function parseOptionalNumber(rawValue: string): number | null {
  const trimmed = rawValue.trim();
  if (trimmed === '') {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}