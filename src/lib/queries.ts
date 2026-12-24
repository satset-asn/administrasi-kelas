import { sql } from "./db";
import { serializeRow, serializeRows } from "./serialize";
import type {
  Activity,
  ClassIdentity,
  DashboardData,
  Incident,
  Lesson,
  Officer,
  ParentRecord,
  Picket,
  Student,
  Transfer,
} from "./types";
import { jakartaToday } from "./validate";

export async function getIdentity(): Promise<ClassIdentity> {
  const rows = await sql<Record<string, unknown>>(
    "select * from class_identity where id = 1",
  );
  if (!rows[0]) {
    throw new Error("Identitas kelas belum tersedia.");
  }
  return serializeRow<ClassIdentity>(rows[0]);
}

export async function listStudents(): Promise<Student[]> {
  const rows = await sql<Record<string, unknown>>(
    "select * from students order by status asc, full_name asc",
  );
  return serializeRows<Student>(rows);
}

export async function listActiveStudents(): Promise<Student[]> {
  const rows = await sql<Record<string, unknown>>(
    "select * from students where status = 'Aktif' order by full_name asc",
  );
  return serializeRows<Student>(rows);
}

export async function listParents(): Promise<ParentRecord[]> {
  const rows = await sql<Record<string, unknown>>(
    `select p.*, s.full_name as student_name, s.nis, s.status as student_status
     from parents p
     join students s on s.id = p.student_id
     order by s.full_name asc`,
  );
  return serializeRows<ParentRecord>(rows);
}

export async function listOfficers(): Promise<Officer[]> {
  const rows = await sql<Record<string, unknown>>(
    `select o.*, s.full_name as student_name, s.status as student_status
     from class_officers o
     left join students s on s.id = o.student_id
     order by o.sort_order asc, o.position asc`,
  );
  return serializeRows<Officer>(rows);
}

export async function listLessons(): Promise<Lesson[]> {
  const rows = await sql<Record<string, unknown>>(
    "select * from lessons order by case day when 'Senin' then 1 when 'Selasa' then 2 when 'Rabu' then 3 when 'Kamis' then 4 when 'Jumat' then 5 else 6 end, period asc",
  );
  return serializeRows<Lesson>(rows);
}

export async function listPickets(): Promise<Picket[]> {
  const rows = await sql<Record<string, unknown>>(
    `select p.*, s.full_name as student_name, s.nis, s.status as student_status
     from pickets p
     join students s on s.id = p.student_id
     order by case p.day when 'Senin' then 1 when 'Selasa' then 2 when 'Rabu' then 3 when 'Kamis' then 4 when 'Jumat' then 5 else 6 end, s.full_name asc`,
  );
  return serializeRows<Picket>(rows);
}

export async function listIncidents(): Promise<Incident[]> {
  const rows = await sql<Record<string, unknown>>(
    `select i.*, s.full_name as student_name
     from incidents i
     left join students s on s.id = i.student_id
     order by i.incident_date desc, i.id desc`,
  );
  return serializeRows<Incident>(rows);
}

export async function listActivities(): Promise<Activity[]> {
  const rows = await sql<Record<string, unknown>>(
    "select * from activities order by activity_date desc, id desc",
  );
  return serializeRows<Activity>(rows);
}

export async function listTransfers(): Promise<Transfer[]> {
  const rows = await sql<Record<string, unknown>>(
    "select * from transfers order by transfer_date desc, id desc",
  );
  return serializeRows<Transfer>(rows);
}

export async function getDashboard(): Promise<DashboardData> {
  const identity = await getIdentity();
  const today = jakartaToday();
  const statsRows = await sql<{
    active: string | number;
    male: string | number;
    female: string | number;
  }>(
    `select
       count(*) filter (where status = 'Aktif') as active,
       count(*) filter (where status = 'Aktif' and gender = 'L') as male,
       count(*) filter (where status = 'Aktif' and gender = 'P') as female
     from students`,
  );
  const transferRows = await sql<{
    transferred_in: string | number;
    transferred_out: string | number;
  }>(
    `select
       count(*) filter (where transfer_type = 'pindah_masuk') as transferred_in,
       count(*) filter (where transfer_type = 'pindah_keluar') as transferred_out
     from transfers`,
  );
  const officers = await listOfficers();
  const lessons = await listLessons();
  const pickets = await listPickets();
  const incidents = await listIncidents();
  const activities = await listActivities();
  const stats = statsRows[0] ?? { active: 0, male: 0, female: 0 };
  const transfers = transferRows[0] ?? { transferred_in: 0, transferred_out: 0 };

  return {
    identity,
    stats: {
      active: Number(stats.active),
      male: Number(stats.male),
      female: Number(stats.female),
      transferred_in: Number(transfers.transferred_in),
      transferred_out: Number(transfers.transferred_out),
    },
    officers,
    today_name: today.dayName,
    today_lessons: lessons.filter((item) => item.day === today.dayName),
    today_pickets: pickets.filter((item) => item.day === today.dayName),
    recent_incidents: incidents.slice(0, 4),
    recent_activities: activities.slice(0, 4),
  };
}
