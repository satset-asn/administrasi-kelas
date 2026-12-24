import { sql } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { listLessons } from "@/lib/queries";
import { serializeRow } from "@/lib/serialize";
import type { Lesson } from "@/lib/types";
import {
  HttpError,
  asInt,
  optionalString,
  parseDay,
  requiredString,
} from "@/lib/validate";

export const runtime = "nodejs";

export async function GET() {
  try {
    return json(await listLessons());
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const day = parseDay(body.day);
    const period = asInt(body.period, "Jam ke");
    if (period < 1 || period > 12) throw new HttpError("Jam ke harus antara 1 dan 12.");
    const rows = await sql<Record<string, unknown>>(
      `insert into lessons (day, period, start_time, end_time, subject, teacher, notes)
       values ($1,$2,$3,$4,$5,$6,$7) returning *`,
      [
        day,
        period,
        optionalString(body.start_time, 10),
        optionalString(body.end_time, 10),
        requiredString(body.subject, "Mata pelajaran", 80),
        optionalString(body.teacher, 120),
        optionalString(body.notes, 200),
      ],
    );
    return json(serializeRow<Lesson>(rows[0]), 201);
  } catch (error) {
    return fail(error);
  }
}
