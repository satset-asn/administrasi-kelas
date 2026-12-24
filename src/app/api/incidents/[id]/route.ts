import { sql } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { serializeRow } from "@/lib/serialize";
import type { Incident } from "@/lib/types";
import {
  HttpError,
  asInt,
  optionalString,
  parseId,
  parseIncidentCategory,
  parseIncidentStatus,
  requiredDate,
  requiredString,
} from "@/lib/validate";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

function optionalStudentId(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  return asInt(value, "Siswa");
}

export async function PUT(request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const body = await readJson(request);
    const studentId = optionalStudentId(body.student_id);
    if (studentId !== null) {
      const student = await sql<{ id: number }>(
        "select id from students where id = $1",
        [studentId],
      );
      if (!student[0]) throw new HttpError("Siswa tidak ditemukan.", 404);
    }
    const rows = await sql<Record<string, unknown>>(
      `update incidents set
         incident_date = $1, student_id = $2, category = $3,
         description = $4, follow_up = $5, status = $6
       where id = $7 returning *`,
      [
        requiredDate(body.incident_date, "Tanggal kejadian"),
        studentId,
        parseIncidentCategory(body.category),
        requiredString(body.description, "Uraian kejadian", 2000),
        optionalString(body.follow_up, 2000),
        parseIncidentStatus(body.status),
        id,
      ],
    );
    if (!rows[0]) throw new HttpError("Catatan kejadian tidak ditemukan.", 404);
    return json(serializeRow<Incident>(rows[0]));
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const rows = await sql<{ id: number }>(
      "delete from incidents where id = $1 returning id",
      [id],
    );
    if (!rows[0]) throw new HttpError("Catatan kejadian tidak ditemukan.", 404);
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
