import { withTransaction } from "@/lib/db";
import { fail, json } from "@/lib/api";

export const runtime = "nodejs";

export async function POST() {
  try {
    await withTransaction(async (query) => {
      await query("delete from transfers");
      await query("delete from incidents");
      await query("delete from activities");
      await query("delete from pickets");
      await query("delete from class_officers");
      await query("delete from lessons");
      await query("delete from parents");
      await query("delete from students");
    });
    return json({
      ok: true,
      message: "Seluruh data administrasi kelas telah dikosongkan. Identitas kelas tetap tersimpan.",
    });
  } catch (error) {
    return fail(error);
  }
}
