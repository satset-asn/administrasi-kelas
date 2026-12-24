import { sql } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { listPickets } from "@/lib/queries";
import { serializeRow } from "@/lib/serialize";
import type { Picket } from "@/lib/types";
import { HttpError, asInt, parseDay } from "@/lib/validate";

export const runtime = "nodejs";

export async function GET() {
  try {
    return json(await listPickets());
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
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
      "insert into pickets (day, student_id) values ($1,$2) returning *",
      [parseDay(body.day), studentId],
    );
    return json(serializeRow<Picket>(rows[0]), 201);
  } catch (error) {
    return fail(error);
  }
}
