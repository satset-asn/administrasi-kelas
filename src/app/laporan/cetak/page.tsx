"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Button, EmptyState } from "@/components/ui";
import { api, formatDate, genderLabel } from "@/lib/client";
import { downloadReportPdf, type ReportPayload } from "@/lib/pdf";
import { DAYS } from "@/lib/types";

function Letterhead({ data, title }: { data: ReportPayload; title: string }) {
  const { identity } = data;
  return (
    <header className="letterhead">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={identity.school_logo || "/logo-sekolah.svg"} alt="Logo sekolah" />
      <div>
        <h1>{identity.school_name}</h1>
        <p>{identity.school_address}</p>
        <p>NPSN {identity.npsn || "-"} · Kelas {identity.class_name} · {identity.academic_year} · Semester {identity.semester}</p>
        <p><strong>{title}</strong></p>
      </div>
    </header>
  );
}

function Signatures({ data }: { data: ReportPayload }) {
  return (
    <div className="sign-grid">
      <div>
        <p>Mengetahui,<br />Kepala Sekolah</p>
        <div className="sign-space" />
        <p>{data.identity.principal_name || "................................"}<br />NIP {data.identity.principal_nip || "-"}</p>
      </div>
      <div>
        <p>Wali Kelas</p>
        <div className="sign-space" />
        <p>{data.identity.homeroom_name}<br />NIP {data.identity.homeroom_nip || "-"}</p>
      </div>
    </div>
  );
}

function PrintBody() {
  const params = useSearchParams();
  const kind = (params.get("jenis") || "profil") as "profil" | "siswa" | "laporan";
  const [data, setData] = useState<ReportPayload | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<ReportPayload>("/api/reports")
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error) return <EmptyState text={error} />;
  if (!data) return <EmptyState text="Menyiapkan laporan..." />;

  const title =
    kind === "siswa"
      ? "Laporan Data Siswa dan Orang Tua"
      : kind === "laporan"
        ? "Laporan Kejadian, Kegiatan, dan Mutasi Siswa"
        : "Profil Kelas Lengkap";

  return (
    <div className="print-page">
      <div className="no-print page-actions" style={{ marginBottom: 16 }}>
        <Button variant="secondary" onClick={() => window.print()}>Cetak / simpan PDF peramban</Button>
        <Button onClick={() => downloadReportPdf(kind, data)}>Unduh PDF</Button>
      </div>
      <Letterhead data={data} title={title} />
      {kind === "profil" ? (
        <>
          <p>Wali kelas: {data.identity.homeroom_name} · Siswa aktif: {data.stats.active} (L {data.stats.male} / P {data.stats.female})</p>
          <h3>Pengurus Kelas</h3>
          <table>
            <thead><tr><th>Jabatan</th><th>Nama</th></tr></thead>
            <tbody>{data.officers.map((item) => <tr key={item.id}><td>{item.position}</td><td>{item.student_name || "-"}</td></tr>)}</tbody>
          </table>
          <h3>Jadwal Pelajaran</h3>
          <table>
            <thead><tr><th>Hari</th><th>Jam</th><th>Waktu</th><th>Mapel</th><th>Guru</th></tr></thead>
            <tbody>{data.lessons.map((item) => <tr key={item.id}><td>{item.day}</td><td>{item.period}</td><td>{item.start_time}-{item.end_time}</td><td>{item.subject}</td><td>{item.teacher}</td></tr>)}</tbody>
          </table>
          <h3>Jadwal Piket</h3>
          <table>
            <thead><tr><th>Hari</th><th>Petugas</th></tr></thead>
            <tbody>
              {DAYS.map((day) => (
                <tr key={day}>
                  <td>{day}</td>
                  <td>{data.pickets.filter((item) => item.day === day).map((item) => item.student_name).join(", ") || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : null}
      {kind === "siswa" ? (
        <>
          <h3>Data Siswa</h3>
          <table>
            <thead><tr><th>NIS</th><th>Nama</th><th>JK</th><th>TTL</th><th>Status</th></tr></thead>
            <tbody>{data.students.map((item) => <tr key={item.id}><td>{item.nis}</td><td>{item.full_name}</td><td>{genderLabel(item.gender)}</td><td>{item.birth_place}, {formatDate(item.birth_date)}</td><td>{item.status}</td></tr>)}</tbody>
          </table>
          <h3>Data Orang Tua / Wali</h3>
          <table>
            <thead><tr><th>Siswa</th><th>Ayah</th><th>Ibu</th><th>Wali</th><th>Telepon</th></tr></thead>
            <tbody>{data.parents.map((item) => <tr key={item.id}><td>{item.student_name}</td><td>{item.father_name || "-"}</td><td>{item.mother_name || "-"}</td><td>{item.guardian_name || "-"}</td><td>{item.parent_phone || "-"}</td></tr>)}</tbody>
          </table>
        </>
      ) : null}
      {kind === "laporan" ? (
        <>
          <h3>Catatan Kejadian</h3>
          <table>
            <thead><tr><th>Tanggal</th><th>Siswa</th><th>Kategori</th><th>Uraian</th><th>Status</th></tr></thead>
            <tbody>{data.incidents.map((item) => <tr key={item.id}><td>{formatDate(item.incident_date)}</td><td>{item.student_name || "Kelas"}</td><td>{item.category}</td><td>{item.description}</td><td>{item.status}</td></tr>)}</tbody>
          </table>
          <h3>Kegiatan Kelas</h3>
          <table>
            <thead><tr><th>Tanggal</th><th>Kegiatan</th><th>Hasil</th></tr></thead>
            <tbody>{data.activities.map((item) => <tr key={item.id}><td>{formatDate(item.activity_date)}</td><td>{item.name}</td><td>{item.result || item.description}</td></tr>)}</tbody>
          </table>
          <h3>Mutasi Siswa</h3>
          <table>
            <thead><tr><th>Tanggal</th><th>Jenis</th><th>Siswa</th><th>Asal/Tujuan</th></tr></thead>
            <tbody>{data.transfers.map((item) => <tr key={item.id}><td>{formatDate(item.transfer_date)}</td><td>{item.transfer_type === "pindah_masuk" ? "Pindah Masuk" : "Pindah Keluar"}</td><td>{item.student_name}</td><td>{item.school_from_to}</td></tr>)}</tbody>
          </table>
        </>
      ) : null}
      <Signatures data={data} />
    </div>
  );
}

export default function CetakPage() {
  return (
    <Suspense fallback={<EmptyState text="Menyiapkan laporan..." />}>
      <PrintBody />
    </Suspense>
  );
}
