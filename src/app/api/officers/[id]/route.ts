import { sql } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { serializeRow } from "@/lib/serialize";
import type { Officer } from "@/lib/types";
import {
  HttpError,
  asInt,
  optionalString,
  parseId,
  requiredString,
} from "@/lib/validate";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const body = await readJson(request);
    const studentId =
      body.student_id === null || body.student_id === "" || body.student_id === undefined
        ? null
        : asInt(body.student_id, "Siswa");
    if (studentId !== null) {
      const student = await sql<{ status: string }>(
        "select status from students where id = $1",
        [studentId],
      );
      if (!student[0]) throw new HttpError("Siswa tidak ditemukan.", 404);
      if (student[0].status !== "Aktif") {
        throw new HttpError("Pengurus harus dipilih dari siswa aktif.");
      }
    }
    const rows = await sql<Record<string, unknown>>(
      `update class_officers set position = $1, student_id = $2, notes = $3
       where id = $4 returning *`,
      [
        requiredString(body.position, "Jabatan", 80),
        studentId,
        optionalString(body.notes, 300),
        id,
      ],
    );
    if (!rows[0]) throw new HttpError("Pengurus tidak ditemukan.", 404);
    return json(serializeRow<Officer>(rows[0]));
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const rows = await sql<{ id: number }>(
      "delete from class_officers where id = $1 returning id",
      [id],
    );
    if (!rows[0]) throw new HttpError("Pengurus tidak ditemukan.", 404);
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
