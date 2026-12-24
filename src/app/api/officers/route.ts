import { sql } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { listOfficers } from "@/lib/queries";
import { serializeRow } from "@/lib/serialize";
import type { Officer } from "@/lib/types";
import { HttpError, asInt, optionalString, requiredString } from "@/lib/validate";

export const runtime = "nodejs";

async function assertActiveStudent(studentId: number | null) {
  if (studentId === null) return;
  const rows = await sql<{ id: number; status: string }>(
    "select id, status from students where id = $1",
    [studentId],
  );
  if (!rows[0]) throw new HttpError("Siswa tidak ditemukan.", 404);
  if (rows[0].status !== "Aktif") {
    throw new HttpError("Pengurus harus dipilih dari siswa aktif.");
  }
}

export async function GET() {
  try {
    return json(await listOfficers());
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const studentId =
      body.student_id === null || body.student_id === "" || body.student_id === undefined
        ? null
        : asInt(body.student_id, "Siswa");
    await assertActiveStudent(studentId);
    const maxSort = await sql<{ max: number | null }>(
      "select max(sort_order) as max from class_officers",
    );
    const rows = await sql<Record<string, unknown>>(
      `insert into class_officers (position, student_id, notes, sort_order)
       values ($1,$2,$3,$4) returning *`,
      [
        requiredString(body.position, "Jabatan", 80),
        studentId,
        optionalString(body.notes, 300),
        Number(maxSort[0]?.max ?? 0) + 1,
      ],
    );
    return json(serializeRow<Officer>(rows[0]), 201);
  } catch (error) {
    return fail(error);
  }
}
