import { NextResponse } from "next/server";
import { fail } from "@/lib/api";
import { buildStudentTemplate } from "@/lib/excel";

export const runtime = "nodejs";

export async function GET() {
  try {
    const workbook = await buildStudentTemplate();
    const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
    return new NextResponse(buffer, {
      headers: {
        "content-type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "content-disposition":
          'attachment; filename="template-siswa-orang-tua.xlsx"',
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    return fail(error);
  }
}
