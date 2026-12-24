import { sql } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { serializeRow } from "@/lib/serialize";
import type { Lesson } from "@/lib/types";
import {
  HttpError,
  asInt,
  optionalString,
  parseDay,
  parseId,
  requiredString,
} from "@/lib/validate";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const body = await readJson(request);
    const period = asInt(body.period, "Jam ke");
    if (period < 1 || period > 12) throw new HttpError("Jam ke harus antara 1 dan 12.");
    const rows = await sql<Record<string, unknown>>(
      `update lessons set
         day = $1, period = $2, start_time = $3, end_time = $4,
         subject = $5, teacher = $6, notes = $7
       where id = $8 returning *`,
      [
        parseDay(body.day),
        period,
        optionalString(body.start_time, 10),
        optionalString(body.end_time, 10),
        requiredString(body.subject, "Mata pelajaran", 80),
        optionalString(body.teacher, 120),
        optionalString(body.notes, 200),
        id,
      ],
    );
    if (!rows[0]) throw new HttpError("Jadwal tidak ditemukan.", 404);
    return json(serializeRow<Lesson>(rows[0]));
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const rows = await sql<{ id: number }>(
      "delete from lessons where id = $1 returning id",
      [id],
    );
    if (!rows[0]) throw new HttpError("Jadwal tidak ditemukan.", 404);
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
