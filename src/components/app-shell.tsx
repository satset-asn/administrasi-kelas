"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useIdentity } from "./identity-context";

const NAV = [
  { href: "/", label: "Dashboard", icon: "▣" },
  { href: "/identitas", label: "Identitas Kelas", icon: "🏫" },
  { href: "/siswa", label: "Data Siswa", icon: "👥" },
  { href: "/orang-tua", label: "Orang Tua / Wali", icon: "👪" },
  { href: "/pengurus", label: "Pengurus Kelas", icon: "⭐" },
  { href: "/jadwal", label: "Jadwal Pelajaran", icon: "🗓️" },
  { href: "/piket", label: "Jadwal Piket", icon: "🧹" },
  { href: "/kejadian", label: "Catatan Kejadian", icon: "📝" },
  { href: "/kegiatan", label: "Kegiatan Kelas", icon: "📌" },
  { href: "/mutasi", label: "Mutasi Siswa", icon: "🔁" },
  { href: "/laporan", label: "Cetak Laporan", icon: "🖨️" },
  { href: "/pengaturan", label: "Pengaturan", icon: "⚙️" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { identity } = useIdentity();
  const [open, setOpen] = useState(false);
  const isPrint = pathname.startsWith("/laporan/cetak");

  if (isPrint) return <>{children}</>;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={identity?.school_logo || "/logo-sekolah.svg"}
            alt="Logo sekolah"
            className="brand-logo"
          />
          <div>
            <strong>Administrasi Kelas Digital</strong>
            <span>{identity?.school_name || "Memuat identitas..."}</span>
          </div>
        </div>
        <nav>
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "active" : ""}
                onClick={() => setOpen(false)}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      {open ? <button className="drawer-mask" onClick={() => setOpen(false)} /> : null}
      <div className="main-wrap">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(true)} aria-label="Buka menu">
            ☰
          </button>
          <div>
            <strong>{identity?.class_name || "Kelas"}</strong>
            <span>
              {identity
                ? `${identity.academic_year} · Semester ${identity.semester}`
                : "Memuat..."}
            </span>
          </div>
          <div className="topbar-meta">
            <span>{identity?.homeroom_name || ""}</span>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
