import { sql } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { getIdentity } from "@/lib/queries";
import { serializeRow } from "@/lib/serialize";
import type { ClassIdentity } from "@/lib/types";
import {
  optionalString,
  parseSemester,
  requiredString,
  safeLogo,
} from "@/lib/validate";

export const runtime = "nodejs";

export async function GET() {
  try {
    return json(await getIdentity());
  } catch (error) {
    return fail(error);
  }
}

export async function PUT(request: Request) {
  try {
    const body = await readJson(request);
    const rows = await sql<Record<string, unknown>>(
      `update class_identity set
         school_name = $1,
         school_logo = $2,
         school_address = $3,
         npsn = $4,
         class_name = $5,
         homeroom_name = $6,
         homeroom_nip = $7,
         principal_name = $8,
         principal_nip = $9,
         academic_year = $10,
         semester = $11,
         updated_at = now()
       where id = 1
       returning *`,
      [
        requiredString(body.school_name, "Nama sekolah", 160),
        safeLogo(body.school_logo),
        optionalString(body.school_address, 300),
        optionalString(body.npsn, 20),
        requiredString(body.class_name, "Nama kelas", 40),
        requiredString(body.homeroom_name, "Nama wali kelas", 120),
        optionalString(body.homeroom_nip, 30),
        optionalString(body.principal_name, 120),
        optionalString(body.principal_nip, 30),
        requiredString(body.academic_year, "Tahun pelajaran", 20),
        parseSemester(body.semester),
      ],
    );
    return json(serializeRow<ClassIdentity>(rows[0]));
  } catch (error) {
    return fail(error);
  }
}
