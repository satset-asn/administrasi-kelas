import { sql } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { serializeRow } from "@/lib/serialize";
import type { Activity } from "@/lib/types";
import {
  HttpError,
  optionalString,
  parseId,
  requiredDate,
  requiredString,
} from "@/lib/validate";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const body = await readJson(request);
    const rows = await sql<Record<string, unknown>>(
      `update activities set
         activity_date = $1, name = $2, category = $3, person_in_charge = $4,
         location = $5, description = $6, result = $7
       where id = $8 returning *`,
      [
        requiredDate(body.activity_date, "Tanggal kegiatan"),
        requiredString(body.name, "Nama kegiatan", 160),
        optionalString(body.category, 80),
        optionalString(body.person_in_charge, 120),
        optionalString(body.location, 120),
        optionalString(body.description, 2000),
        optionalString(body.result, 2000),
        id,
      ],
    );
    if (!rows[0]) throw new HttpError("Kegiatan tidak ditemukan.", 404);
    return json(serializeRow<Activity>(rows[0]));
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const rows = await sql<{ id: number }>(
      "delete from activities where id = $1 returning id",
      [id],
    );
    if (!rows[0]) throw new HttpError("Kegiatan tidak ditemukan.", 404);
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
