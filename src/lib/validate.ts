import {
  DAYS,
  GENDERS,
  INCIDENT_CATEGORIES,
  INCIDENT_STATUSES,
  SEMESTERS,
  STUDENT_STATUSES,
  TRANSFER_TYPES,
} from "./types";

export class HttpError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function asString(value: unknown, fallback = ""): string {
  if (value === null || value === undefined) return fallback;
  return String(value).trim();
}

export function requiredString(value: unknown, label: string, max = 200): string {
  const text = asString(value);
  if (!text) throw new HttpError(`${label} wajib diisi.`);
  if (text.length > max) throw new HttpError(`${label} terlalu panjang.`);
  return text;
}

export function optionalString(value: unknown, max = 500): string {
  const text = asString(value);
  if (text.length > max) throw new HttpError("Teks terlalu panjang.");
  return text;
}

export function asInt(value: unknown, label: string): number {
  const num = Number(value);
  if (!Number.isInteger(num)) throw new HttpError(`${label} tidak valid.`);
  return num;
}

export function optionalDate(value: unknown, label: string): string | null {
  const text = asString(value);
  if (!text) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    throw new HttpError(`${label} harus berformat YYYY-MM-DD.`);
  }
  return text;
}

export function requiredDate(value: unknown, label: string): string {
  const date = optionalDate(value, label);
  if (!date) throw new HttpError(`${label} wajib diisi.`);
  return date;
}

export function oneOf<T extends string>(
  value: unknown,
  allowed: readonly T[],
  label: string,
): T {
  const text = asString(value) as T;
  if (!allowed.includes(text)) {
    throw new HttpError(`${label} tidak valid.`);
  }
  return text;
}

export function parseGender(value: unknown) {
  return oneOf(value, GENDERS, "Jenis kelamin");
}

export function parseStudentStatus(value: unknown) {
  return oneOf(value || "Aktif", STUDENT_STATUSES, "Status siswa");
}

export function parseSemester(value: unknown) {
  return oneOf(value, SEMESTERS, "Semester");
}

export function parseDay(value: unknown) {
  return oneOf(value, DAYS, "Hari");
}

export function parseIncidentCategory(value: unknown) {
  return oneOf(value, INCIDENT_CATEGORIES, "Kategori kejadian");
}

export function parseIncidentStatus(value: unknown) {
  return oneOf(value || "Proses", INCIDENT_STATUSES, "Status kejadian");
}

export function parseTransferType(value: unknown) {
  return oneOf(value, TRANSFER_TYPES, "Jenis mutasi");
}

export function parseId(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError("ID tidak valid.");
  }
  return id;
}

export function safeLogo(value: unknown): string | null {
  const text = asString(value);
  if (!text) return null;
  if (text.length > 700_000) {
    throw new HttpError("Ukuran logo terlalu besar. Maksimal sekitar 500 KB.");
  }
  if (text.startsWith("/logo-sekolah.svg")) return text;
  if (/^data:image\/(png|jpeg|jpg|webp|svg\+xml);/i.test(text)) return text;
  if (/^https?:\/\//i.test(text)) return text;
  throw new HttpError("Logo harus berupa unggahan gambar atau URL http/https.");
}

export function jakartaToday(): { iso: string; dayName: string } {
  const now = new Date();
  const iso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const weekday = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
  }).format(now);
  const map: Record<string, string> = {
    Senin: "Senin",
    Selasa: "Selasa",
    Rabu: "Rabu",
    Kamis: "Kamis",
    Jumat: "Jumat",
    Sabtu: "Sabtu",
    Minggu: "Minggu",
  };
  return { iso, dayName: map[weekday] ?? weekday };
}
