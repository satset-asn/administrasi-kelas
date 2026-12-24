"use client";

import { useState } from "react";
import { IdentityForm } from "@/components/identity-form";
import { useToast } from "@/components/toast";
import { Button, ConfirmDialog, Field, Input, PageHeader, Select } from "@/components/ui";
import { api, downloadFile } from "@/lib/client";

const MODULES = [
  { id: "all", label: "Semua modul" },
  { id: "identitas", label: "Identitas" },
  { id: "siswa", label: "Siswa" },
  { id: "orang-tua", label: "Orang Tua" },
  { id: "pengurus", label: "Pengurus" },
  { id: "jadwal", label: "Jadwal Pelajaran" },
  { id: "piket", label: "Jadwal Piket" },
  { id: "kejadian", label: "Kejadian" },
  { id: "kegiatan", label: "Kegiatan" },
  { id: "mutasi", label: "Mutasi" },
];

export default function PengaturanPage() {
  const toast = useToast();
  const [moduleName, setModuleName] = useState("all");
  const [file, setFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [result, setResult] = useState("");

  async function exportExcel() {
    try {
      const filename =
        moduleName === "all"
          ? "administrasi-kelas-lengkap.xlsx"
          : `administrasi-${moduleName}.xlsx`;
      await downloadFile(`/api/export/excel?module=${moduleName}`, filename);
      toast("Berkas Excel berhasil diunduh.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal mengekspor.", "error");
    }
  }

  async function downloadTemplate() {
    try {
      await downloadFile("/api/export/template", "template-siswa-orang-tua.xlsx");
      toast("Template Excel berhasil diunduh.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal mengunduh template.", "error");
    }
  }

  async function importExcel() {
    if (!file) {
      toast("Pilih berkas Excel terlebih dahulu.", "error");
      return;
    }
    setImporting(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const data = await api<{
        message: string;
        errors: { row: number; message: string }[];
      }>("/api/import/students", { method: "POST", body });
      const detail = data.errors.length
        ? `${data.message} ${data.errors.map((item) => `Baris ${item.row}: ${item.message}`).join(" ")}`
        : data.message;
      setResult(detail);
      toast(data.message, data.errors.length ? "error" : "ok");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal mengimpor.", "error");
    } finally {
      setImporting(false);
    }
  }

  async function clearData() {
    try {
      const data = await api<{ message: string }>("/api/admin/clear", { method: "POST" });
      toast(data.message);
      setClearing(false);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal mengosongkan data.", "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Pengaturan"
        description="Ubah identitas sekolah, kelola data, serta impor dan ekspor Excel."
      />
      <div className="stack">
        <IdentityForm />
        <section className="card panel">
          <h3>Ekspor Excel</h3>
          <p className="muted">Unduh workbook lengkap atau per modul dalam format .xlsx.</p>
          <div className="toolbar">
            <Select value={moduleName} onChange={(e) => setModuleName(e.target.value)}>
              {MODULES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </Select>
            <Button onClick={exportExcel}>Ekspor Excel</Button>
          </div>
        </section>
        <section className="card panel">
          <h3>Impor Data Siswa & Orang Tua</h3>
          <p className="muted">Unduh template, isi data, lalu unggah berkas .xlsx. NIS yang sudah ada akan diperbarui.</p>
          <div className="toolbar">
            <Button variant="secondary" onClick={downloadTemplate}>Unduh template</Button>
          </div>
          <Field label="Berkas Excel">
            <Input type="file" accept=".xlsx" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </Field>
          <Button onClick={importExcel} disabled={importing}>{importing ? "Mengimpor..." : "Impor ke database"}</Button>
          {result ? <p className="muted" style={{ marginTop: 12 }}>{result}</p> : null}
        </section>
        <section className="card panel">
          <h3>Kelola data administrasi</h3>
          <p className="muted">Kosongkan data contoh jika ingin mulai dari kelas yang masih kosong. Identitas kelas tetap tersimpan.</p>
          <Button variant="danger" onClick={() => setClearing(true)}>Kosongkan data kelas</Button>
        </section>
      </div>
      {clearing ? (
        <ConfirmDialog
          title="Kosongkan data kelas"
          message="Semua siswa, orang tua, pengurus, jadwal, piket, kejadian, kegiatan, dan mutasi akan dihapus. Tindakan ini tidak dapat dibatalkan."
          confirmLabel="Kosongkan"
          onClose={() => setClearing(false)}
          onConfirm={clearData}
        />
      ) : null}
    </>
  );
}
