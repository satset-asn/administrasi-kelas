import { sql } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { listParents } from "@/lib/queries";
import { serializeRow } from "@/lib/serialize";
import type { ParentRecord } from "@/lib/types";
import { HttpError, asInt, optionalString } from "@/lib/validate";

export const runtime = "nodejs";

export async function GET() {
  try {
    return json(await listParents());
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const studentId = asInt(body.student_id, "Siswa");
    const student = await sql<{ id: number }>(
      "select id from students where id = $1",
      [studentId],
    );
    if (!student[0]) throw new HttpError("Siswa tidak ditemukan.", 404);
    const rows = await sql<Record<string, unknown>>(
      `insert into parents
        (student_id, father_name, father_job, mother_name, mother_job, guardian_name, parent_phone, address)
       values ($1,$2,$3,$4,$5,$6,$7,$8)
       on conflict (student_id) do update set
         father_name = excluded.father_name,
         father_job = excluded.father_job,
         mother_name = excluded.mother_name,
         mother_job = excluded.mother_job,
         guardian_name = excluded.guardian_name,
         parent_phone = excluded.parent_phone,
         address = excluded.address,
         updated_at = now()
       returning *`,
      [
        studentId,
        optionalString(body.father_name, 120),
        optionalString(body.father_job, 80),
        optionalString(body.mother_name, 120),
        optionalString(body.mother_job, 80),
        optionalString(body.guardian_name, 120),
        optionalString(body.parent_phone, 30),
        optionalString(body.address, 300),
      ],
    );
    return json(serializeRow<ParentRecord>(rows[0]), 201);
  } catch (error) {
    return fail(error);
  }
}
