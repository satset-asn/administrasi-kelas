import { sql } from "@/lib/db";
import { fail, json, readJson } from "@/lib/api";
import { listActivities } from "@/lib/queries";
import { serializeRow } from "@/lib/serialize";
import type { Activity } from "@/lib/types";
import { optionalString, requiredDate, requiredString } from "@/lib/validate";

export const runtime = "nodejs";

export async function GET() {
  try {
    return json(await listActivities());
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const rows = await sql<Record<string, unknown>>(
      `insert into activities
        (activity_date, name, category, person_in_charge, location, description, result)
       values ($1,$2,$3,$4,$5,$6,$7) returning *`,
      [
        requiredDate(body.activity_date, "Tanggal kegiatan"),
        requiredString(body.name, "Nama kegiatan", 160),
        optionalString(body.category, 80),
        optionalString(body.person_in_charge, 120),
        optionalString(body.location, 120),
        optionalString(body.description, 2000),
        optionalString(body.result, 2000),
      ],
    );
    return json(serializeRow<Activity>(rows[0]), 201);
  } catch (error) {
    return fail(error);
  }
}
