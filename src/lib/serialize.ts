const DATE_KEYS = new Set([
  "birth_date",
  "incident_date",
  "activity_date",
  "transfer_date",
]);

function toDateOnly(value: Date): string {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function serializeValue(key: string, value: unknown): unknown {
  if (value instanceof Date) {
    if (DATE_KEYS.has(key)) return toDateOnly(value);
    return value.toISOString();
  }
  if (typeof value === "string" && DATE_KEYS.has(key) && value.includes("T")) {
    return value.slice(0, 10);
  }
  return value;
}

export function serializeRow<T>(row: Record<string, unknown>): T {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    out[key] = serializeValue(key, value);
  }
  return out as T;
}

export function serializeRows<T>(rows: Record<string, unknown>[]): T[] {
  return rows.map((row) => serializeRow<T>(row));
}
