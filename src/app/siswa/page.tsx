"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useToast } from "@/components/toast";
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  Textarea,
} from "@/components/ui";
import { api, formatDate, genderLabel } from "@/lib/client";
import type { Student } from "@/lib/types";

const blank = {
  nis: "",
  nisn: "",
  full_name: "",
  gender: "L",
  birth_place: "",
  birth_date: "",
  religion: "",
  address: "",
  phone: "",
  status: "Aktif",
};

export default function SiswaPage() {
  const toast = useToast();
  const [rows, setRows] = useState<Student[]>([]);
  const [q, setQ] = useState("");
  const [gender, setGender] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<Student | null>(null);
  const [form, setForm] = useState(blank);
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState<Student | null>(null);

  async function load() {
    setRows(await api<Student[]>("/api/students"));
  }

  useEffect(() => {
    load().catch((err: Error) => toast(err.message, "error"));
  }, [toast]);

  const filtered = useMemo(() => {
    return rows.filter((item) => {
      const hay = `${item.nis} ${item.nisn} ${item.full_name}`.toLowerCase();
      return (
        hay.includes(q.toLowerCase()) &&
        (!gender || item.gender === gender) &&
        (!status || item.status === status)
      );
    });
  }, [rows, q, gender, status]);

  function startCreate() {
    setEditing(null);
    setForm(blank);
    setOpen(true);
  }

  function startEdit(item: Student) {
    setEditing(item);
    setForm({
      nis: item.nis,
      nisn: item.nisn,
      full_name: item.full_name,
      gender: item.gender,
      birth_place: item.birth_place,
      birth_date: item.birth_date || "",
      religion: item.religion,
      address: item.address,
      phone: item.phone,
      status: item.status,
    });
    setOpen(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      if (editing) {
        await api(`/api/students/${editing.id}`, { method: "PUT", body: JSON.stringify(form) });
        toast("Data siswa diperbarui.");
      } else {
        await api("/api/students", { method: "POST", body: JSON.stringify(form) });
        toast("Siswa baru ditambahkan.");
      }
      setOpen(false);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal menyimpan.", "error");
    }
  }

  async function remove() {
    if (!deleting) return;
    try {
      await api(`/api/students/${deleting.id}`, { method: "DELETE" });
      toast("Data siswa dihapus.");
      setDeleting(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal menghapus.", "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Data Lengkap Siswa"
        description="Kelola identitas siswa. Data ini terhubung ke orang tua, pengurus, piket, kejadian, dan mutasi."
        actions={<Button onClick={startCreate}>Tambah siswa</Button>}
      />
      <div className="toolbar">
        <Input placeholder="Cari NIS, NISN, atau nama" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select value={gender} onChange={(e) => setGender(e.target.value)}>
          <option value="">Semua jenis kelamin</option>
          <option value="L">Laki-laki</option>
          <option value="P">Perempuan</option>
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Semua status</option>
          <option value="Aktif">Aktif</option>
          <option value="Pindah Keluar">Pindah Keluar</option>
        </Select>
      </div>
      <div className="card table-wrap">
        {filtered.length === 0 ? <EmptyState text="Tidak ada data siswa." /> : (
          <table>
            <thead>
              <tr>
                <th>NIS</th><th>Nama</th><th>JK</th><th>TTL</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>{item.nis}<div className="muted">{item.nisn || "-"}</div></td>
                  <td>{item.full_name}<div className="muted">{item.phone || "-"}</div></td>
                  <td>{genderLabel(item.gender)}</td>
                  <td>{item.birth_place || "-"}, {formatDate(item.birth_date)}</td>
                  <td><Badge tone={item.status === "Aktif" ? "ok" : "danger"}>{item.status}</Badge></td>
                  <td className="row-actions">
                    <Button variant="secondary" onClick={() => startEdit(item)}>Ubah</Button>
                    <Button variant="danger" onClick={() => setDeleting(item)}>Hapus</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {open ? (
        <Modal title={editing ? "Ubah data siswa" : "Tambah siswa"} onClose={() => setOpen(false)}>
          <form onSubmit={save}>
            <div className="form-grid">
              <Field label="NIS"><Input value={form.nis} onChange={(e) => setForm({ ...form, nis: e.target.value })} required /></Field>
              <Field label="NISN"><Input value={form.nisn} onChange={(e) => setForm({ ...form, nisn: e.target.value })} /></Field>
              <Field label="Nama lengkap"><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required /></Field>
              <Field label="Jenis kelamin">
                <Select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </Select>
              </Field>
              <Field label="Tempat lahir"><Input value={form.birth_place} onChange={(e) => setForm({ ...form, birth_place: e.target.value })} /></Field>
              <Field label="Tanggal lahir"><Input type="date" value={form.birth_date} onChange={(e) => setForm({ ...form, birth_date: e.target.value })} /></Field>
              <Field label="Agama"><Input value={form.religion} onChange={(e) => setForm({ ...form, religion: e.target.value })} /></Field>
              <Field label="No. HP"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
              <Field label="Status">
                <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option>Aktif</option>
                  <option>Pindah Keluar</option>
                </Select>
              </Field>
            </div>
            <Field label="Alamat"><Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
            <div className="modal-actions">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit">Simpan</Button>
            </div>
          </form>
        </Modal>
      ) : null}
      {deleting ? (
        <ConfirmDialog
          title="Hapus siswa"
          message={`Hapus ${deleting.full_name}? Data orang tua dan piket terkait juga akan terhapus.`}
          onClose={() => setDeleting(null)}
          onConfirm={remove}
        />
      ) : null}
    </>
  );
}
