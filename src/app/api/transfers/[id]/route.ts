import { sql, withTransaction } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { serializeRow } from "@/lib/serialize";
import type { Transfer } from "@/lib/types";
import {
  HttpError,
  optionalString,
  parseId,
  requiredDate,
} from "@/lib/validate";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    const body = await readJson(request);
    const rows = await sql<Record<string, unknown>>(
      `update transfers set
         transfer_date = $1, school_from_to = $2, reason = $3,
         letter_number = $4, notes = $5
       where id = $6 returning *`,
      [
        requiredDate(body.transfer_date, "Tanggal mutasi"),
        optionalString(body.school_from_to, 160),
        optionalString(body.reason, 500),
        optionalString(body.letter_number, 80),
        optionalString(body.notes, 500),
        id,
      ],
    );
    if (!rows[0]) throw new HttpError("Data mutasi tidak ditemukan.", 404);
    return json(serializeRow<Transfer>(rows[0]));
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_request: Request, context: Ctx) {
  try {
    const id = parseId((await context.params).id);
    await withTransaction(async (query) => {
      const rows = await query<{
        id: number;
        transfer_type: string;
        student_id: number | null;
      }>("select id, transfer_type, student_id from transfers where id = $1", [id]);
      if (!rows[0]) throw new HttpError("Data mutasi tidak ditemukan.", 404);
      if (rows[0].transfer_type === "pindah_keluar" && rows[0].student_id) {
        await query(
          "update students set status = 'Aktif', updated_at = now() where id = $1",
          [rows[0].student_id],
        );
      }
      await query("delete from transfers where id = $1", [id]);
    });
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
