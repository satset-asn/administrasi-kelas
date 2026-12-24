import { sql } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { serializeRow } from "@/lib/serialize";
import type { ParentRecord } from "@/lib/types";
import { HttpError, optionalString, parseId } from "@/lib/validate";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const body = await readJson(request);
    const rows = await sql<Record<string, unknown>>(
      `update parents set
         father_name = $1, father_job = $2, mother_name = $3, mother_job = $4,
         guardian_name = $5, parent_phone = $6, address = $7, updated_at = now()
       where id = $8
       returning *`,
      [
        optionalString(body.father_name, 120),
        optionalString(body.father_job, 80),
        optionalString(body.mother_name, 120),
        optionalString(body.mother_job, 80),
        optionalString(body.guardian_name, 120),
        optionalString(body.parent_phone, 30),
        optionalString(body.address, 300),
        id,
      ],
    );
    if (!rows[0]) throw new HttpError("Data orang tua tidak ditemukan.", 404);
    return json(serializeRow<ParentRecord>(rows[0]));
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const rows = await sql<Record<string, unknown>>(
      `update parents set
         father_name = '', father_job = '', mother_name = '', mother_job = '',
         guardian_name = '', parent_phone = '', address = '', updated_at = now()
       where id = $1
       returning *`,
      [id],
    );
    if (!rows[0]) throw new HttpError("Data orang tua tidak ditemukan.", 404);
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
