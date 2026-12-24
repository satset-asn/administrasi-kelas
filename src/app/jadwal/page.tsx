"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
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
import { DAYS, type Lesson } from "@/lib/types";

const blank = {
  day: "Senin",
  period: "1",
  start_time: "",
  end_time: "",
  subject: "",
  teacher: "",
  notes: "",
};

export default function JadwalPage() {
  const toast = useToast();
  const [rows, setRows] = useState<Lesson[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Lesson | null>(null);
  const [deleting, setDeleting] = useState<Lesson | null>(null);
  const [form, setForm] = useState(blank);

  async function load() {
    setRows(await api<Lesson[]>("/api/lessons"));
  }

  useEffect(() => {
    load().catch((err: Error) => toast(err.message, "error"));
  }, [toast]);

  const grouped = useMemo(() => {
    return DAYS.map((day) => ({ day, items: rows.filter((item) => item.day === day) }));
  }, [rows]);

  function startCreate() {
    setEditing(null);
    setForm(blank);
    setOpen(true);
  }

  function startEdit(item: Lesson) {
    setEditing(item);
    setForm({
      day: item.day,
      period: String(item.period),
      start_time: item.start_time,
      end_time: item.end_time,
      subject: item.subject,
      teacher: item.teacher,
      notes: item.notes,
    });
    setOpen(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    const payload = { ...form, period: Number(form.period) };
    try {
      if (editing) {
        await api(`/api/lessons/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
        toast("Jadwal pelajaran diperbarui.");
      } else {
        await api("/api/lessons", { method: "POST", body: JSON.stringify(payload) });
        toast("Jadwal pelajaran ditambahkan.");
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
      await api(`/api/lessons/${deleting.id}`, { method: "DELETE" });
      toast("Jadwal dihapus.");
      setDeleting(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal menghapus.", "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Jadwal Pelajaran"
        description="Susunan mingguan Senin sampai Sabtu."
        actions={<Button onClick={startCreate}>Tambah jadwal</Button>}
      />
      {rows.length === 0 ? <EmptyState text="Belum ada jadwal pelajaran." /> : (
        <div className="week-grid">
          {grouped.map((group) => (
            <section className="day-col" key={group.day}>
              <h4>{group.day}</h4>
              {group.items.map((item) => (
                <div className="lesson-chip" key={item.id}>
                  <strong>Jam {item.period} · {item.subject}</strong>
                  <div className="muted">{item.start_time}–{item.end_time}</div>
                  <div>{item.teacher || "-"}</div>
                  {item.notes ? <div className="muted">{item.notes}</div> : null}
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
        <Modal title={editing ? "Ubah jadwal" : "Tambah jadwal"} onClose={() => setOpen(false)}>
          <form onSubmit={save}>
            <div className="form-grid">
              <Field label="Hari">
                <Select value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>
                  {DAYS.map((day) => <option key={day}>{day}</option>)}
                </Select>
              </Field>
              <Field label="Jam ke"><Input type="number" min={1} max={12} value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} required /></Field>
              <Field label="Waktu mulai"><Input value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} placeholder="07.00" /></Field>
              <Field label="Waktu selesai"><Input value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} placeholder="07.40" /></Field>
              <Field label="Mata pelajaran"><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required /></Field>
              <Field label="Guru pengampu"><Input value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })} /></Field>
            </div>
            <Field label="Catatan"><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
            <div className="modal-actions">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit">Simpan</Button>
            </div>
          </form>
        </Modal>
      ) : null}
      {deleting ? (
        <ConfirmDialog title="Hapus jadwal" message={`Hapus ${deleting.subject} hari ${deleting.day}?`} onClose={() => setDeleting(null)} onConfirm={remove} />
      ) : null}
    </>
  );
}
