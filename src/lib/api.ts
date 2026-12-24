import { NextResponse } from "next/server";
import { HttpError } from "./validate";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

export function fail(error: unknown) {
  if (error instanceof HttpError) {
    return json({ error: error.message }, error.status);
  }
  const message = error instanceof Error ? error.message : "Terjadi kesalahan.";
  if (message.includes("duplicate key") || message.includes("unique")) {
    return json({ error: "Data bentrok dengan catatan yang sudah ada." }, 409);
  }
  console.error(error);
  return json({ error: "Terjadi kesalahan pada server." }, 500);
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new HttpError("Data yang dikirim tidak valid.");
    }
    return body as Record<string, unknown>;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError("Data JSON tidak dapat dibaca.");
  }
}
