"use client";

import { useEffect, useState } from "react";
import { Badge, EmptyState, PageHeader } from "@/components/ui";
import { api, formatDate } from "@/lib/client";
import type { DashboardData } from "@/lib/types";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<DashboardData>("/api/dashboard")
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error) return <EmptyState text={error} />;
  if (!data) return <EmptyState text="Memuat dashboard..." />;

  const { identity, stats } = data;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Ringkasan administrasi kelas yang terhubung langsung dengan data tersimpan."
      />
      <section className="hero-card card">
        {/* Logo can be a data URL or remote URL stored in the database. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={identity.school_logo || "/logo-sekolah.svg"} alt="Logo sekolah" />
        <div>
          <h2>{identity.school_name}</h2>
          <p>
            Kelas {identity.class_name} · {identity.academic_year} · Semester {identity.semester}
          </p>
          <p>Wali kelas: {identity.homeroom_name}</p>
        </div>
      </section>
      <section className="stats-grid">
        <article className="stat-card"><span>Jumlah siswa aktif</span><strong>{stats.active}</strong></article>
        <article className="stat-card"><span>Laki-laki</span><strong>{stats.male}</strong></article>
        <article className="stat-card"><span>Perempuan</span><strong>{stats.female}</strong></article>
        <article className="stat-card"><span>Mutasi masuk / keluar</span><strong>{stats.transferred_in} / {stats.transferred_out}</strong></article>
      </section>
      <section className="dash-grid">
        <article className="panel">
          <h3>Pengurus kelas</h3>
          <div className="list">
            {data.officers.length === 0 ? <EmptyState text="Belum ada pengurus." /> : data.officers.map((item) => (
              <div className="list-item" key={item.id}>
                <strong>{item.position}</strong>
                <span>{item.student_name || "Belum ditetapkan"}</span>
              </div>
            ))}
          </div>
        </article>
        <article className="panel">
          <h3>Jadwal hari ini ({data.today_name})</h3>
          <div className="list">
            {data.today_lessons.length === 0 ? <EmptyState text="Tidak ada pelajaran hari ini." /> : data.today_lessons.map((item) => (
              <div className="list-item" key={item.id}>
                <strong>Jam {item.period} · {item.subject}</strong>
                <span>{item.start_time}–{item.end_time} · {item.teacher || "Guru belum diisi"}</span>
              </div>
            ))}
          </div>
        </article>
        <article className="panel">
          <h3>Piket hari ini</h3>
          <div className="list">
            {data.today_pickets.length === 0 ? <EmptyState text="Belum ada petugas piket hari ini." /> : data.today_pickets.map((item) => (
              <div className="list-item" key={item.id}>
                <strong>{item.student_name}</strong>
                <span>NIS {item.nis}</span>
              </div>
            ))}
          </div>
        </article>
        <article className="panel">
          <h3>Kejadian terbaru</h3>
          <div className="list">
            {data.recent_incidents.length === 0 ? <EmptyState text="Belum ada catatan kejadian." /> : data.recent_incidents.map((item) => (
              <div className="list-item" key={item.id}>
                <strong>{item.category} · {item.student_name || "Kelas"}</strong>
                <span>{formatDate(item.incident_date)} · {item.description}</span>
                <Badge tone={item.status === "Selesai" ? "ok" : "warn"}>{item.status}</Badge>
              </div>
            ))}
          </div>
        </article>
        <article className="panel">
          <h3>Kegiatan terbaru</h3>
          <div className="list">
            {data.recent_activities.length === 0 ? <EmptyState text="Belum ada kegiatan." /> : data.recent_activities.map((item) => (
              <div className="list-item" key={item.id}>
                <strong>{item.name}</strong>
                <span>{formatDate(item.activity_date)} · {item.location || "Lokasi belum diisi"}</span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </>
  );
}
