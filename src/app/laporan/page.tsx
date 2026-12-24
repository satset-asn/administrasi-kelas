"use client";

import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/toast";
import { Button, PageHeader } from "@/components/ui";
import { api } from "@/lib/client";
import { downloadReportPdf, type ReportPayload } from "@/lib/pdf";

const REPORTS = [
  {
    kind: "profil" as const,
    title: "Profil Kelas Lengkap",
    text: "Identitas, statistik siswa, pengurus, jadwal pelajaran, dan jadwal piket.",
  },
  {
    kind: "siswa" as const,
    title: "Laporan Data Siswa & Orang Tua",
    text: "Daftar siswa lengkap beserta data orang tua atau wali.",
  },
  {
    kind: "laporan" as const,
    title: "Laporan Kejadian, Kegiatan, & Mutasi",
    text: "Rekap catatan kejadian, kegiatan kelas, dan mutasi siswa.",
  },
];

export default function LaporanPage() {
  const toast = useToast();
  const [busy, setBusy] = useState("");

  async function download(kind: "profil" | "siswa" | "laporan") {
    setBusy(kind);
    try {
      const data = await api<ReportPayload>("/api/reports");
      await downloadReportPdf(kind, data);
      toast("Berkas PDF berhasil diunduh.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal membuat PDF.", "error");
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      <PageHeader
        title="Cetak Profil Kelas & Laporan"
        description="Setiap laporan memakai kop sekolah, identitas kelas, dan kolom tanda tangan wali kelas serta kepala sekolah."
      />
      <div className="stack">
        {REPORTS.map((item) => (
          <article className="card panel" key={item.kind}>
            <h3>{item.title}</h3>
            <p className="muted">{item.text}</p>
            <div className="page-actions" style={{ marginTop: 12 }}>
              <Link href={`/laporan/cetak?jenis=${item.kind}`}>
                <Button variant="secondary">Buka tampilan cetak</Button>
              </Link>
              <Button onClick={() => download(item.kind)} disabled={busy === item.kind}>
                {busy === item.kind ? "Menyiapkan PDF..." : "Unduh PDF"}
              </Button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
