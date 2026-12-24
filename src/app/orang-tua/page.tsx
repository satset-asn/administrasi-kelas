"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useToast } from "@/components/toast";
import { Button, EmptyState, Field, Input, Modal, PageHeader, Textarea } from "@/components/ui";
import { api } from "@/lib/client";
import type { ParentRecord } from "@/lib/types";

export default function OrangTuaPage() {
  const toast = useToast();
  const [rows, setRows] = useState<ParentRecord[]>([]);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<ParentRecord | null>(null);
  const [form, setForm] = useState({
    father_name: "",
    father_job: "",
    mother_name: "",
    mother_job: "",
    guardian_name: "",
    parent_phone: "",
    address: "",
  });

  async function load() {
    setRows(await api<ParentRecord[]>("/api/parents"));
  }

  useEffect(() => {
    load().catch((err: Error) => toast(err.message, "error"));
  }, [toast]);

  const filtered = useMemo(
    () =>
      rows.filter((item) =>
        `${item.student_name} ${item.nis} ${item.father_name} ${item.mother_name}`
          .toLowerCase()
          .includes(q.toLowerCase()),
      ),
    [rows, q],
  );

  function startEdit(item: ParentRecord) {
    setEditing(item);
    setForm({
      father_name: item.father_name,
      father_job: item.father_job,
      mother_name: item.mother_name,
      mother_job: item.mother_job,
      guardian_name: item.guardian_name,
      parent_phone: item.parent_phone,
      address: item.address,
    });
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!editing) return;
    try {
      await api(`/api/parents/${editing.id}`, { method: "PUT", body: JSON.stringify(form) });
      toast("Data orang tua disimpan.");
      setEditing(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal menyimpan.", "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Data Orang Tua / Wali Siswa"
        description="Setiap catatan terhubung langsung ke data siswa."
      />
      <div className="toolbar">
        <Input placeholder="Cari siswa atau orang tua" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="card table-wrap">
        {filtered.length === 0 ? <EmptyState text="Belum ada data orang tua." /> : (
          <table>
            <thead>
              <tr>
                <th>Siswa</th><th>Ayah</th><th>Ibu</th><th>Wali</th><th>Telepon</th><th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>{item.student_name}<div className="muted">NIS {item.nis}</div></td>
                  <td>{item.father_name || "-"}<div className="muted">{item.father_job || "-"}</div></td>
                  <td>{item.mother_name || "-"}<div className="muted">{item.mother_job || "-"}</div></td>
                  <td>{item.guardian_name || "-"}</td>
                  <td>{item.parent_phone || "-"}</td>
                  <td><Button variant="secondary" onClick={() => startEdit(item)}>Ubah</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {editing ? (
        <Modal title={`Orang tua ${editing.student_name}`} onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <div className="form-grid">
              <Field label="Nama ayah"><Input value={form.father_name} onChange={(e) => setForm({ ...form, father_name: e.target.value })} /></Field>
              <Field label="Pekerjaan ayah"><Input value={form.father_job} onChange={(e) => setForm({ ...form, father_job: e.target.value })} /></Field>
              <Field label="Nama ibu"><Input value={form.mother_name} onChange={(e) => setForm({ ...form, mother_name: e.target.value })} /></Field>
              <Field label="Pekerjaan ibu"><Input value={form.mother_job} onChange={(e) => setForm({ ...form, mother_job: e.target.value })} /></Field>
              <Field label="Nama wali"><Input value={form.guardian_name} onChange={(e) => setForm({ ...form, guardian_name: e.target.value })} /></Field>
              <Field label="Telepon / WhatsApp"><Input value={form.parent_phone} onChange={(e) => setForm({ ...form, parent_phone: e.target.value })} /></Field>
            </div>
            <Field label="Alamat"><Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
            <div className="modal-actions">
              <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Batal</Button>
              <Button type="submit">Simpan</Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </>
  );
}
