"use client";

import { FormEvent, useEffect, useState } from "react";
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
import { api, formatDate } from "@/lib/client";
import { INCIDENT_CATEGORIES, type Incident, type Student } from "@/lib/types";

const blank = {
  incident_date: "",
  student_id: "",
  category: "Disiplin",
  description: "",
  follow_up: "",
  status: "Proses",
};

export default function KejadianPage() {
  const toast = useToast();
  const [rows, setRows] = useState<Incident[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Incident | null>(null);
  const [deleting, setDeleting] = useState<Incident | null>(null);
  const [form, setForm] = useState(blank);

  async function load() {
    const [incidents, allStudents] = await Promise.all([
      api<Incident[]>("/api/incidents"),
      api<Student[]>("/api/students"),
    ]);
    setRows(incidents);
    setStudents(allStudents);
  }

  useEffect(() => {
    load().catch((err: Error) => toast(err.message, "error"));
  }, [toast]);

  function startCreate() {
    setEditing(null);
    setForm({ ...blank, incident_date: new Date().toISOString().slice(0, 10) });
    setOpen(true);
  }

  function startEdit(item: Incident) {
    setEditing(item);
    setForm({
      incident_date: item.incident_date,
      student_id: item.student_id ? String(item.student_id) : "",
      category: item.category,
      description: item.description,
      follow_up: item.follow_up,
      status: item.status,
    });
    setOpen(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    const payload = { ...form, student_id: form.student_id ? Number(form.student_id) : null };
    try {
      if (editing) {
        await api(`/api/incidents/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
        toast("Catatan kejadian diperbarui.");
      } else {
        await api("/api/incidents", { method: "POST", body: JSON.stringify(payload) });
        toast("Catatan kejadian disimpan.");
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
      await api(`/api/incidents/${deleting.id}`, { method: "DELETE" });
      toast("Catatan kejadian dihapus.");
      setDeleting(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal menghapus.", "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Catatan Kejadian / Masalah di Kelas"
        description="Catat kejadian, tindak lanjut, dan status penanganan."
        actions={<Button onClick={startCreate}>Tambah catatan</Button>}
      />
      <div className="card table-wrap">
        {rows.length === 0 ? <EmptyState text="Belum ada catatan kejadian." /> : (
          <table>
            <thead>
              <tr><th>Tanggal</th><th>Siswa</th><th>Kategori</th><th>Uraian</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id}>
                  <td>{formatDate(item.incident_date)}</td>
                  <td>{item.student_name || "Kelas"}</td>
                  <td>{item.category}</td>
                  <td>{item.description}<div className="muted">{item.follow_up || "Belum ada tindak lanjut"}</div></td>
                  <td><Badge tone={item.status === "Selesai" ? "ok" : "warn"}>{item.status}</Badge></td>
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
        <Modal title={editing ? "Ubah kejadian" : "Tambah kejadian"} onClose={() => setOpen(false)}>
          <form onSubmit={save}>
            <div className="form-grid">
              <Field label="Tanggal"><Input type="date" value={form.incident_date} onChange={(e) => setForm({ ...form, incident_date: e.target.value })} required /></Field>
              <Field label="Siswa terkait">
                <Select value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })}>
                  <option value="">Masalah kelas / tidak terkait satu siswa</option>
                  {students.map((item) => <option key={item.id} value={item.id}>{item.full_name}</option>)}
                </Select>
              </Field>
              <Field label="Kategori">
                <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {INCIDENT_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
                </Select>
              </Field>
              <Field label="Status">
                <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option>Proses</option>
                  <option>Selesai</option>
                </Select>
              </Field>
            </div>
            <Field label="Uraian kejadian"><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></Field>
            <Field label="Tindak lanjut"><Textarea value={form.follow_up} onChange={(e) => setForm({ ...form, follow_up: e.target.value })} /></Field>
            <div className="modal-actions">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit">Simpan</Button>
            </div>
          </form>
        </Modal>
      ) : null}
      {deleting ? (
        <ConfirmDialog title="Hapus catatan" message="Hapus catatan kejadian ini?" onClose={() => setDeleting(null)} onConfirm={remove} />
      ) : null}
    </>
  );
}
