import { fail, json } from "@/lib/api";
import { getDashboard } from "@/lib/queries";

export const runtime = "nodejs";

export async function GET() {
  try {
    return json(await getDashboard());
  } catch (error) {
    return fail(error);
  }
}
