import { sql } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { serializeRow } from "@/lib/serialize";
import type { Picket } from "@/lib/types";
import { HttpError, asInt, parseDay, parseId } from "@/lib/validate";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const body = await readJson(request);
    const studentId = asInt(body.student_id, "Siswa");
    const student = await sql<{ status: string }>(
      "select status from students where id = $1",
      [studentId],
    );
    if (!student[0]) throw new HttpError("Siswa tidak ditemukan.", 404);
    if (student[0].status !== "Aktif") {
      throw new HttpError("Petugas piket harus dipilih dari siswa aktif.");
    }
    const rows = await sql<Record<string, unknown>>(
      "update pickets set day = $1, student_id = $2 where id = $3 returning *",
      [parseDay(body.day), studentId, id],
    );
    if (!rows[0]) throw new HttpError("Jadwal piket tidak ditemukan.", 404);
    return json(serializeRow<Picket>(rows[0]));
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const rows = await sql<{ id: number }>(
      "delete from pickets where id = $1 returning id",
      [id],
    );
    if (!rows[0]) throw new HttpError("Jadwal piket tidak ditemukan.", 404);
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
