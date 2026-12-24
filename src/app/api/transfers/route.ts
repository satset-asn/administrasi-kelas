import { withTransaction } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { listTransfers } from "@/lib/queries";
import { serializeRow } from "@/lib/serialize";
import type { Transfer } from "@/lib/types";
import {
  HttpError,
  asInt,
  optionalDate,
  optionalString,
  parseGender,
  parseTransferType,
  requiredDate,
  requiredString,
} from "@/lib/validate";

export const runtime = "nodejs";

export async function GET() {
  try {
    return json(await listTransfers());
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const transferType = parseTransferType(body.transfer_type);
    const transferDate = requiredDate(body.transfer_date, "Tanggal mutasi");
    const school = optionalString(body.school_from_to, 160);
    const reason = optionalString(body.reason, 500);
    const letter = optionalString(body.letter_number, 80);
    const notes = optionalString(body.notes, 500);

    const transfer = await withTransaction(async (query) => {
      let studentId: number | null = null;
      let studentName = "";
      let nis = "";

      if (transferType === "pindah_keluar") {
        studentId = asInt(body.student_id, "Siswa");
        const students = await query<{
          id: number;
          full_name: string;
          nis: string;
          status: string;
        }>("select id, full_name, nis, status from students where id = $1", [
          studentId,
        ]);
        if (!students[0]) throw new HttpError("Siswa tidak ditemukan.", 404);
        if (students[0].status !== "Aktif") {
          throw new HttpError("Hanya siswa aktif yang dapat dicatat pindah keluar.");
        }
        studentName = students[0].full_name;
        nis = students[0].nis;
        await query(
          "update students set status = 'Pindah Keluar', updated_at = now() where id = $1",
          [studentId],
        );
      } else {
        const existingId =
          body.student_id === null ||
          body.student_id === undefined ||
          body.student_id === ""
            ? null
            : asInt(body.student_id, "Siswa");
        if (existingId) {
          const students = await query<{
            id: number;
            full_name: string;
            nis: string;
          }>("select id, full_name, nis from students where id = $1", [existingId]);
          if (!students[0]) throw new HttpError("Siswa tidak ditemukan.", 404);
          studentId = students[0].id;
          studentName = students[0].full_name;
          nis = students[0].nis;
          await query(
            "update students set status = 'Aktif', updated_at = now() where id = $1",
            [studentId],
          );
        } else {
          nis = requiredString(body.nis, "NIS", 30);
          studentName = requiredString(body.full_name, "Nama lengkap", 120);
          const clash = await query<{ id: number; full_name: string }>(
            "select id, full_name from students where nis = $1",
            [nis],
          );
          if (clash[0]) {
            studentId = clash[0].id;
            studentName = clash[0].full_name;
            await query(
              "update students set status = 'Aktif', updated_at = now() where id = $1",
              [studentId],
            );
          } else {
            const created = await query<{ id: number }>(
              `insert into students
                (nis, nisn, full_name, gender, birth_place, birth_date, religion, address, phone, status)
               values ($1,$2,$3,$4,$5,$6,$7,$8,$9,'Aktif')
               returning id`,
              [
                nis,
                optionalString(body.nisn, 30),
                studentName,
                parseGender(body.gender),
                optionalString(body.birth_place, 80),
                optionalDate(body.birth_date, "Tanggal lahir"),
                optionalString(body.religion, 40),
                optionalString(body.address, 300),
                optionalString(body.phone, 30),
              ],
            );
            studentId = created[0].id;
            await query("insert into parents (student_id) values ($1)", [studentId]);
          }
        }
      }

      const rows = await query<Record<string, unknown>>(
        `insert into transfers
          (transfer_type, transfer_date, student_id, student_name, nis, school_from_to, reason, letter_number, notes)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         returning *`,
        [
          transferType,
          transferDate,
          studentId,
          studentName,
          nis,
          school,
          reason,
          letter,
          notes,
        ],
      );
      return serializeRow<Transfer>(rows[0]);
    });

    return json(transfer, 201);
  } catch (error) {
    return fail(error);
  }
}
