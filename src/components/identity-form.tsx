"use client";

import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/client";
import type { ClassIdentity } from "@/lib/types";
import { useIdentity } from "./identity-context";
import { useToast } from "./toast";
import { Button, Field, Input, Select, Textarea } from "./ui";

const empty: ClassIdentity = {
  id: 1,
  school_name: "",
  school_logo: "/logo-sekolah.svg",
  school_address: "",
  npsn: "",
  class_name: "",
  homeroom_name: "",
  homeroom_nip: "",
  principal_name: "",
  principal_nip: "",
  academic_year: "",
  semester: "Ganjil",
  updated_at: "",
};

export function IdentityForm() {
  const toast = useToast();
  const { identity, refresh } = useIdentity();
  const [form, setForm] = useState<ClassIdentity>(empty);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (identity) setForm(identity);
  }, [identity]);

  function set<K extends keyof ClassIdentity>(key: K, value: ClassIdentity[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onLogo(file?: File) {
    if (!file) return;
    if (file.size > 500 * 1024) {
      toast("Ukuran logo maksimal 500 KB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => set("school_logo", String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await api("/api/identity", { method: "PUT", body: JSON.stringify(form) });
      await refresh();
      toast("Identitas kelas berhasil disimpan.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal menyimpan.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card panel" onSubmit={onSubmit}>
      <div className="hero-card" style={{ boxShadow: "none", border: 0, padding: 0, marginBottom: 16 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={form.school_logo || "/logo-sekolah.svg"} alt="Logo sekolah" className="logo-preview" />
        <div>
          <Field label="Unggah logo sekolah">
            <Input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => onLogo(e.target.files?.[0])} />
          </Field>
          <Field label="Atau tempel URL logo">
            <Input
              value={form.school_logo?.startsWith("data:") ? "" : form.school_logo || ""}
              onChange={(e) => set("school_logo", e.target.value)}
              placeholder="https://..."
            />
          </Field>
        </div>
      </div>
      <div className="form-grid">
        <Field label="Nama sekolah">
          <Input value={form.school_name} onChange={(e) => set("school_name", e.target.value)} required />
        </Field>
        <Field label="NPSN">
          <Input value={form.npsn} onChange={(e) => set("npsn", e.target.value)} />
        </Field>
        <Field label="Nama kelas">
          <Input value={form.class_name} onChange={(e) => set("class_name", e.target.value)} required />
        </Field>
        <Field label="Tahun pelajaran">
          <Input value={form.academic_year} onChange={(e) => set("academic_year", e.target.value)} required />
        </Field>
        <Field label="Semester">
          <Select value={form.semester} onChange={(e) => set("semester", e.target.value)}>
            <option>Ganjil</option>
            <option>Genap</option>
          </Select>
        </Field>
        <Field label="Nama wali kelas">
          <Input value={form.homeroom_name} onChange={(e) => set("homeroom_name", e.target.value)} required />
        </Field>
        <Field label="NIP wali kelas">
          <Input value={form.homeroom_nip} onChange={(e) => set("homeroom_nip", e.target.value)} />
        </Field>
        <Field label="Nama kepala sekolah">
          <Input value={form.principal_name} onChange={(e) => set("principal_name", e.target.value)} />
        </Field>
        <Field label="NIP kepala sekolah">
          <Input value={form.principal_nip} onChange={(e) => set("principal_nip", e.target.value)} />
        </Field>
      </div>
      <Field label="Alamat sekolah">
        <Textarea value={form.school_address} onChange={(e) => set("school_address", e.target.value)} />
      </Field>
      <Button type="submit" disabled={saving}>{saving ? "Menyimpan..." : "Simpan identitas"}</Button>
    </form>
  );
}
