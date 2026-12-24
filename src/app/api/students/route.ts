import { withTransaction } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { listStudents } from "@/lib/queries";
import { serializeRow } from "@/lib/serialize";
import type { Student } from "@/lib/types";
import {
  HttpError,
  optionalDate,
  optionalString,
  parseGender,
  parseStudentStatus,
  requiredString,
} from "@/lib/validate";

export const runtime = "nodejs";

export async function GET() {
  try {
    return json(await listStudents());
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const student = await withTransaction(async (query) => {
      const existing = await query<{ id: number }>(
        "select id from students where nis = $1",
        [requiredString(body.nis, "NIS", 30)],
      );
      if (existing[0]) throw new HttpError("NIS sudah terdaftar.", 409);
      const rows = await query<Record<string, unknown>>(
        `insert into students
          (nis, nisn, full_name, gender, birth_place, birth_date, religion, address, phone, status)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         returning *`,
        [
          requiredString(body.nis, "NIS", 30),
          optionalString(body.nisn, 30),
          requiredString(body.full_name, "Nama lengkap", 120),
          parseGender(body.gender),
          optionalString(body.birth_place, 80),
          optionalDate(body.birth_date, "Tanggal lahir"),
          optionalString(body.religion, 40),
          optionalString(body.address, 300),
          optionalString(body.phone, 30),
          parseStudentStatus(body.status),
        ],
      );
      await query(
        "insert into parents (student_id) values ($1) on conflict (student_id) do nothing",
        [rows[0].id],
      );
      return serializeRow<Student>(rows[0]);
    });
    return json(student, 201);
  } catch (error) {
    return fail(error);
  }
}
