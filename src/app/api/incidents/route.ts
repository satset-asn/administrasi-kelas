import { sql } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { listIncidents } from "@/lib/queries";
import { serializeRow } from "@/lib/serialize";
import type { Incident } from "@/lib/types";
import {
  HttpError,
  asInt,
  optionalString,
  parseIncidentCategory,
  parseIncidentStatus,
  requiredDate,
  requiredString,
} from "@/lib/validate";

export const runtime = "nodejs";

function optionalStudentId(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  return asInt(value, "Siswa");
}

export async function GET() {
  try {
    return json(await listIncidents());
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const studentId = optionalStudentId(body.student_id);
    if (studentId !== null) {
      const student = await sql<{ id: number }>(
        "select id from students where id = $1",
        [studentId],
      );
      if (!student[0]) throw new HttpError("Siswa tidak ditemukan.", 404);
    }
    const rows = await sql<Record<string, unknown>>(
      `insert into incidents (incident_date, student_id, category, description, follow_up, status)
       values ($1,$2,$3,$4,$5,$6) returning *`,
      [
        requiredDate(body.incident_date, "Tanggal kejadian"),
        studentId,
        parseIncidentCategory(body.category),
        requiredString(body.description, "Uraian kejadian", 2000),
        optionalString(body.follow_up, 2000),
        parseIncidentStatus(body.status),
      ],
    );
    return json(serializeRow<Incident>(rows[0]), 201);
  } catch (error) {
    return fail(error);
  }
}
