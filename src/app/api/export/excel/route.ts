import { NextResponse } from "next/server";
import { fail } from "@/lib/api";
import { MODULES, buildWorkbook, type ExcelModule } from "@/lib/excel";
import { HttpError } from "@/lib/validate";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const moduleName = (url.searchParams.get("module") || "all") as ExcelModule;
    if (moduleName !== "all" && !MODULES.includes(moduleName)) {
      throw new HttpError("Modul ekspor tidak dikenali.");
    }
    const workbook = await buildWorkbook(moduleName);
    const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
    const filename =
      moduleName === "all"
        ? "administrasi-kelas-lengkap.xlsx"
        : `administrasi-${moduleName}.xlsx`;
    return new NextResponse(buffer, {
      headers: {
        "content-type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "content-disposition": `attachment; filename="${filename}"`,
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    return fail(error);
  }
}
