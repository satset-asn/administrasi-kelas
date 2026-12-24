import { sql } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { serializeRow } from "@/lib/serialize";
import type { Student } from "@/lib/types";
import {
  HttpError,
  optionalDate,
  optionalString,
  parseGender,
  parseId,
  parseStudentStatus,
  requiredString,
} from "@/lib/validate";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const rows = await sql<Record<string, unknown>>(
      "select * from students where id = $1",
      [id],
    );
    if (!rows[0]) throw new HttpError("Siswa tidak ditemukan.", 404);
    return json(serializeRow<Student>(rows[0]));
  } catch (error) {
    return fail(error);
  }
}

export async function PUT(request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const body = await readJson(request);
    const nis = requiredString(body.nis, "NIS", 30);
    const clash = await sql<{ id: number }>(
      "select id from students where nis = $1 and id <> $2",
      [nis, id],
    );
    if (clash[0]) throw new HttpError("NIS sudah terdaftar.", 409);
    const rows = await sql<Record<string, unknown>>(
      `update students set
         nis = $1, nisn = $2, full_name = $3, gender = $4, birth_place = $5,
         birth_date = $6, religion = $7, address = $8, phone = $9, status = $10,
         updated_at = now()
       where id = $11
       returning *`,
      [
        nis,
        optionalString(body.nisn, 30),
        requiredString(body.full_name, "Nama lengkap", 120),
        parseGender(body.gender),
        optionalString(body.birth_place, 80),
        optionalDate(body.birth_date, "Tanggal lahir"),
        optionalString(body.religion, 40),
        optionalString(body.address, 300),
        optionalString(body.phone, 30),
        parseStudentStatus(body.status),
        id,
      ],
    );
    if (!rows[0]) throw new HttpError("Siswa tidak ditemukan.", 404);
    return json(serializeRow<Student>(rows[0]));
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const rows = await sql<{ id: number }>(
      "delete from students where id = $1 returning id",
      [id],
    );
    if (!rows[0]) throw new HttpError("Siswa tidak ditemukan.", 404);
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
