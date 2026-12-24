"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useToast } from "@/components/toast";
import { Button, ConfirmDialog, EmptyState, Field, Modal, PageHeader, Select } from "@/components/ui";
import { api } from "@/lib/client";
import { DAYS, type Picket, type Student } from "@/lib/types";

export default function PiketPage() {
  const toast = useToast();
  const [rows, setRows] = useState<Picket[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Picket | null>(null);
  const [deleting, setDeleting] = useState<Picket | null>(null);
  const [form, setForm] = useState({ day: "Senin", student_id: "" });

  async function load() {
    const [pickets, allStudents] = await Promise.all([
      api<Picket[]>("/api/pickets"),
      api<Student[]>("/api/students"),
    ]);
    setRows(pickets);
    setStudents(allStudents.filter((item) => item.status === "Aktif"));
  }

  useEffect(() => {
    load().catch((err: Error) => toast(err.message, "error"));
  }, [toast]);

  const grouped = useMemo(
    () => DAYS.map((day) => ({ day, items: rows.filter((item) => item.day === day) })),
    [rows],
  );

  function startCreate() {
    setEditing(null);
    setForm({ day: "Senin", student_id: students[0] ? String(students[0].id) : "" });
    setOpen(true);
  }

  function startEdit(item: Picket) {
    setEditing(item);
    setForm({ day: item.day, student_id: String(item.student_id) });
    setOpen(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    const payload = { day: form.day, student_id: Number(form.student_id) };
    try {
      if (editing) {
        await api(`/api/pickets/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
        toast("Jadwal piket diperbarui.");
      } else {
        await api("/api/pickets", { method: "POST", body: JSON.stringify(payload) });
        toast("Petugas piket ditambahkan.");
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
      await api(`/api/pickets/${deleting.id}`, { method: "DELETE" });
      toast("Petugas piket dihapus.");
      setDeleting(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal menghapus.", "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Jadwal Piket Kelas"
        description="Petugas piket dipilih dari siswa aktif."
        actions={<Button onClick={startCreate}>Tambah petugas</Button>}
      />
      {rows.length === 0 ? <EmptyState text="Belum ada jadwal piket." /> : (
        <div className="week-grid">
          {grouped.map((group) => (
            <section className="day-col" key={group.day}>
              <h4>{group.day}</h4>
              {group.items.length === 0 ? <div className="muted">Belum ada petugas</div> : group.items.map((item) => (
                <div className="picket-chip" key={item.id}>
                  <strong>{item.student_name}</strong>
                  <div className="muted">NIS {item.nis}</div>
                  <div className="row-actions" style={{ marginTop: 6 }}>
                    <Button variant="ghost" onClick={() => startEdit(item)}>Ubah</Button>
                    <Button variant="ghost" onClick={() => setDeleting(item)}>Hapus</Button>
                  </div>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
      {open ? (
        <Modal title={editing ? "Ubah piket" : "Tambah piket"} onClose={() => setOpen(false)}>
          <form onSubmit={save}>
            <Field label="Hari">
              <Select value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>
                {DAYS.map((day) => <option key={day}>{day}</option>)}
              </Select>
            </Field>
            <Field label="Siswa aktif">
              <Select value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })} required>
                <option value="">Pilih siswa</option>
                {students.map((item) => (
                  <option key={item.id} value={item.id}>{item.full_name} · {item.nis}</option>
                ))}
              </Select>
            </Field>
            <div className="modal-actions">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit">Simpan</Button>
            </div>
          </form>
        </Modal>
      ) : null}
      {deleting ? (
        <ConfirmDialog title="Hapus piket" message={`Hapus ${deleting.student_name} dari piket ${deleting.day}?`} onClose={() => setDeleting(null)} onConfirm={remove} />
      ) : null}
    </>
  );
}
