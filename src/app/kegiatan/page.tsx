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
  Textarea,
} from "@/components/ui";
import { api, formatDate } from "@/lib/client";
import type { Activity } from "@/lib/types";

const blank = {
  activity_date: "",
  name: "",
  category: "",
  person_in_charge: "",
  location: "",
  description: "",
  result: "",
};

export default function KegiatanPage() {
  const toast = useToast();
  const [rows, setRows] = useState<Activity[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Activity | null>(null);
  const [deleting, setDeleting] = useState<Activity | null>(null);
  const [form, setForm] = useState(blank);

  async function load() {
    setRows(await api<Activity[]>("/api/activities"));
  }

  useEffect(() => {
    load().catch((err: Error) => toast(err.message, "error"));
  }, [toast]);

  function startCreate() {
    setEditing(null);
    setForm({ ...blank, activity_date: new Date().toISOString().slice(0, 10) });
    setOpen(true);
  }

  function startEdit(item: Activity) {
    setEditing(item);
    setForm({
      activity_date: item.activity_date,
      name: item.name,
      category: item.category,
      person_in_charge: item.person_in_charge,
      location: item.location,
      description: item.description,
      result: item.result,
    });
    setOpen(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      if (editing) {
        await api(`/api/activities/${editing.id}`, { method: "PUT", body: JSON.stringify(form) });
        toast("Kegiatan kelas diperbarui.");
      } else {
        await api("/api/activities", { method: "POST", body: JSON.stringify(form) });
        toast("Kegiatan kelas disimpan.");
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
      await api(`/api/activities/${deleting.id}`, { method: "DELETE" });
      toast("Kegiatan dihapus.");
      setDeleting(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal menghapus.", "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Catatan Kegiatan Kelas"
        description="Dokumentasikan kegiatan, penanggung jawab, dan hasilnya."
        actions={<Button onClick={startCreate}>Tambah kegiatan</Button>}
      />
      <div className="card table-wrap">
        {rows.length === 0 ? <EmptyState text="Belum ada kegiatan kelas." /> : (
          <table>
            <thead>
              <tr><th>Tanggal</th><th>Kegiatan</th><th>Penanggung jawab</th><th>Hasil</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id}>
                  <td>{formatDate(item.activity_date)}</td>
                  <td>{item.name}<div className="muted">{item.category || "-"} · {item.location || "-"}</div></td>
                  <td>{item.person_in_charge || "-"}</td>
                  <td>{item.result || item.description || "-"}</td>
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
        <Modal title={editing ? "Ubah kegiatan" : "Tambah kegiatan"} onClose={() => setOpen(false)}>
          <form onSubmit={save}>
            <div className="form-grid">
              <Field label="Tanggal"><Input type="date" value={form.activity_date} onChange={(e) => setForm({ ...form, activity_date: e.target.value })} required /></Field>
              <Field label="Nama kegiatan"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
              <Field label="Kategori"><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>
              <Field label="Penanggung jawab"><Input value={form.person_in_charge} onChange={(e) => setForm({ ...form, person_in_charge: e.target.value })} /></Field>
              <Field label="Lokasi"><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></Field>
            </div>
            <Field label="Uraian kegiatan"><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
            <Field label="Hasil kegiatan"><Textarea value={form.result} onChange={(e) => setForm({ ...form, result: e.target.value })} /></Field>
            <div className="modal-actions">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit">Simpan</Button>
            </div>
          </form>
        </Modal>
      ) : null}
      {deleting ? (
        <ConfirmDialog title="Hapus kegiatan" message={`Hapus ${deleting.name}?`} onClose={() => setDeleting(null)} onConfirm={remove} />
      ) : null}
    </>
  );
}
