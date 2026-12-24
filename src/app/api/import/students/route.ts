import { withTransaction } from "@/lib/db";
import { fail, json } from "@/lib/api";
import { parseStudentWorkbook } from "@/lib/excel";
import { HttpError } from "@/lib/validate";

export const runtime = "nodejs";

const MAX_BYTES = 2 * 1024 * 1024;
const MAX_ROWS = 500;

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      throw new HttpError("Unggah berkas Excel (.xlsx) terlebih dahulu.");
    }
    if (file.size > MAX_BYTES) {
      throw new HttpError("Ukuran berkas maksimal 2 MB.");
    }
    const name = file.name.toLowerCase();
    if (!name.endsWith(".xlsx")) {
      throw new HttpError("Format berkas harus .xlsx.");
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const rows = await parseStudentWorkbook(buffer);
    if (rows.length === 0) throw new HttpError("Tidak ada baris data yang dapat diimpor.");
    if (rows.length > MAX_ROWS) {
      throw new HttpError("Jumlah baris maksimal 500.");
    }

    const errors: { row: number; message: string }[] = [];
    let inserted = 0;
    let updated = 0;

    await withTransaction(async (query) => {
      for (const row of rows) {
        if (!row.nis) {
          errors.push({ row: row.row, message: "NIS wajib diisi." });
          continue;
        }
        if (!row.full_name) {
          errors.push({ row: row.row, message: "Nama lengkap wajib diisi." });
          continue;
        }
        if (row.gender !== "L" && row.gender !== "P") {
          errors.push({ row: row.row, message: "Jenis kelamin harus L atau P." });
          continue;
        }
        const status =
          row.status === "Pindah Keluar" || row.status.toLowerCase() === "pindah keluar"
            ? "Pindah Keluar"
            : row.status === "Aktif" || row.status === ""
              ? "Aktif"
              : "";
        if (!status) {
          errors.push({
            row: row.row,
            message: "Status harus Aktif atau Pindah Keluar.",
          });
          continue;
        }
        if (row.birth_date && !/^\d{4}-\d{2}-\d{2}$/.test(row.birth_date)) {
          errors.push({
            row: row.row,
            message: "Tanggal lahir harus YYYY-MM-DD.",
          });
          continue;
        }

        const existing = await query<{ id: number }>(
          "select id from students where nis = $1",
          [row.nis],
        );
        let studentId: number;
        if (existing[0]) {
          studentId = existing[0].id;
          await query(
            `update students set
               nisn = $1, full_name = $2, gender = $3, birth_place = $4, birth_date = $5,
               religion = $6, address = $7, phone = $8, status = $9, updated_at = now()
             where id = $10`,
            [
              row.nisn,
              row.full_name,
              row.gender,
              row.birth_place,
              row.birth_date || null,
              row.religion,
              row.address,
              row.phone,
              status,
              studentId,
            ],
          );
          updated += 1;
        } else {
          const created = await query<{ id: number }>(
            `insert into students
              (nis, nisn, full_name, gender, birth_place, birth_date, religion, address, phone, status)
             values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
             returning id`,
            [
              row.nis,
              row.nisn,
              row.full_name,
              row.gender,
              row.birth_place,
              row.birth_date || null,
              row.religion,
              row.address,
              row.phone,
              status,
            ],
          );
          studentId = created[0].id;
          inserted += 1;
        }

        await query(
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
             updated_at = now()`,
          [
            studentId,
            row.father_name,
            row.father_job,
            row.mother_name,
            row.mother_job,
            row.guardian_name,
            row.parent_phone,
            row.parent_address || row.address,
          ],
        );
      }
    });

    return json({
      ok: errors.length === 0,
      inserted,
      updated,
      errors,
      message:
        errors.length === 0
          ? `Impor selesai. ${inserted} data baru, ${updated} data diperbarui.`
          : `Impor selesai dengan ${errors.length} baris bermasalah. ${inserted} data baru, ${updated} data diperbarui.`,
    });
  } catch (error) {
    if (error instanceof Error && !(error instanceof HttpError)) {
      return fail(new HttpError(error.message));
    }
    return fail(error);
  }
}
