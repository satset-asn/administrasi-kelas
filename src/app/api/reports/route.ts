import { fail, json } from "@/lib/api";
import {
  getDashboard,
  getIdentity,
  listActivities,
  listIncidents,
  listLessons,
  listOfficers,
  listParents,
  listPickets,
  listStudents,
  listTransfers,
} from "@/lib/queries";

export const runtime = "nodejs";

export async function GET() {
  try {
    const [
      identity,
      dashboard,
      students,
      parents,
      officers,
      lessons,
      pickets,
      incidents,
      activities,
      transfers,
    ] = await Promise.all([
      getIdentity(),
      getDashboard(),
      listStudents(),
      listParents(),
      listOfficers(),
      listLessons(),
      listPickets(),
      listIncidents(),
      listActivities(),
      listTransfers(),
    ]);
    return json({
      identity,
      stats: dashboard.stats,
      students,
      parents,
      officers,
      lessons,
      pickets,
      incidents,
      activities,
      transfers,
    });
  } catch (error) {
    return fail(error);
  }
}
