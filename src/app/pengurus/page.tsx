"use client";

import { FormEvent, useEffect, useState } from "react";
import { useToast } from "@/components/toast";
import {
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
import { api } from "@/lib/client";
import type { Officer, Student } from "@/lib/types";

export default function PengurusPage() {
  const toast = useToast();
  const [rows, setRows] = useState<Officer[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Officer | null>(null);
  const [deleting, setDeleting] = useState<Officer | null>(null);
  const [form, setForm] = useState({ position: "", student_id: "", notes: "" });

  async function load() {
    const [officers, allStudents] = await Promise.all([
      api<Officer[]>("/api/officers"),
      api<Student[]>("/api/students"),
    ]);
    setRows(officers);
    setStudents(allStudents.filter((item) => item.status === "Aktif"));
  }

  useEffect(() => {
    load().catch((err: Error) => toast(err.message, "error"));
  }, [toast]);

  function startCreate() {
    setEditing(null);
    setForm({ position: "", student_id: "", notes: "" });
    setOpen(true);
  }

  function startEdit(item: Officer) {
    setEditing(item);
    setForm({
      position: item.position,
      student_id: item.student_id ? String(item.student_id) : "",
      notes: item.notes,
    });
    setOpen(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    const payload = { ...form, student_id: form.student_id ? Number(form.student_id) : null };
    try {
      if (editing) {
        await api(`/api/officers/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
        toast("Pengurus kelas diperbarui.");
      } else {
        await api("/api/officers", { method: "POST", body: JSON.stringify(payload) });
        toast("Pengurus kelas ditambahkan.");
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
      await api(`/api/officers/${deleting.id}`, { method: "DELETE" });
      toast("Jabatan pengurus dihapus.");
      setDeleting(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal menghapus.", "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Daftar Pengurus Kelas"
        description="Pengurus dipilih langsung dari siswa aktif di Data Siswa."
        actions={<Button onClick={startCreate}>Tambah jabatan</Button>}
      />
      <div className="card table-wrap">
        {rows.length === 0 ? <EmptyState text="Belum ada pengurus kelas." /> : (
          <table>
            <thead><tr><th>Jabatan</th><th>Siswa</th><th>Catatan</th><th></th></tr></thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id}>
                  <td>{item.position}</td>
                  <td>{item.student_name || "Belum ditetapkan"}{item.student_status === "Pindah Keluar" ? " (Pindah Keluar)" : ""}</td>
                  <td>{item.notes || "-"}</td>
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
        <Modal title={editing ? "Ubah pengurus" : "Tambah pengurus"} onClose={() => setOpen(false)}>
          <form onSubmit={save}>
            <Field label="Jabatan"><Input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} required /></Field>
            <Field label="Siswa aktif">
              <Select value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })}>
                <option value="">Belum ditetapkan</option>
                {students.map((item) => (
                  <option key={item.id} value={item.id}>{item.full_name} · {item.nis}</option>
                ))}
              </Select>
            </Field>
            <Field label="Catatan"><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
            <div className="modal-actions">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit">Simpan</Button>
            </div>
          </form>
        </Modal>
      ) : null}
      {deleting ? (
        <ConfirmDialog title="Hapus jabatan" message={`Hapus ${deleting.position}?`} onClose={() => setDeleting(null)} onConfirm={remove} />
      ) : null}
    </>
  );
}
