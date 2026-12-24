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
import type { Student, Transfer } from "@/lib/types";

const blank = {
  transfer_type: "pindah_masuk",
  transfer_date: "",
  student_id: "",
  nis: "",
  nisn: "",
  full_name: "",
  gender: "L",
  birth_place: "",
  birth_date: "",
  religion: "",
  address: "",
  phone: "",
  school_from_to: "",
  reason: "",
  letter_number: "",
  notes: "",
};

export default function MutasiPage() {
  const toast = useToast();
  const [rows, setRows] = useState<Transfer[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Transfer | null>(null);
  const [deleting, setDeleting] = useState<Transfer | null>(null);
  const [form, setForm] = useState(blank);

  async function load() {
    const [transfers, allStudents] = await Promise.all([
      api<Transfer[]>("/api/transfers"),
      api<Student[]>("/api/students"),
    ]);
    setRows(transfers);
    setStudents(allStudents);
  }

  useEffect(() => {
    load().catch((err: Error) => toast(err.message, "error"));
  }, [toast]);

  function startCreate() {
    setEditing(null);
    setForm({ ...blank, transfer_date: new Date().toISOString().slice(0, 10) });
    setOpen(true);
  }

  function startEdit(item: Transfer) {
    setEditing(item);
    setForm({
      ...blank,
      transfer_type: item.transfer_type,
      transfer_date: item.transfer_date,
      student_id: item.student_id ? String(item.student_id) : "",
      school_from_to: item.school_from_to,
      reason: item.reason,
      letter_number: item.letter_number,
      notes: item.notes,
    });
    setOpen(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    try {
      if (editing) {
        await api(`/api/transfers/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify({
            transfer_date: form.transfer_date,
            school_from_to: form.school_from_to,
            reason: form.reason,
            letter_number: form.letter_number,
            notes: form.notes,
          }),
        });
        toast("Data mutasi diperbarui.");
      } else {
        await api("/api/transfers", {
          method: "POST",
          body: JSON.stringify({
            ...form,
            student_id: form.student_id ? Number(form.student_id) : null,
          }),
        });
        toast("Mutasi siswa dicatat dan data siswa diperbarui.");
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
      await api(`/api/transfers/${deleting.id}`, { method: "DELETE" });
      toast("Data mutasi dihapus.");
      setDeleting(null);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Gagal menghapus.", "error");
    }
  }

  const activeStudents = students.filter((item) => item.status === "Aktif");

  return (
    <>
      <PageHeader
        title="Mutasi Siswa"
        description="Pindah masuk menambah atau mengaktifkan siswa. Pindah keluar mengubah status siswa menjadi Pindah Keluar."
        actions={<Button onClick={startCreate}>Catat mutasi</Button>}
      />
      <div className="card table-wrap">
        {rows.length === 0 ? <EmptyState text="Belum ada data mutasi." /> : (
          <table>
            <thead>
              <tr><th>Tanggal</th><th>Jenis</th><th>Siswa</th><th>Asal / Tujuan</th><th>Surat</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id}>
                  <td>{formatDate(item.transfer_date)}</td>
                  <td>
                    <Badge tone={item.transfer_type === "pindah_masuk" ? "ok" : "danger"}>
                      {item.transfer_type === "pindah_masuk" ? "Pindah Masuk" : "Pindah Keluar"}
                    </Badge>
                  </td>
                  <td>{item.student_name}<div className="muted">NIS {item.nis || "-"}</div></td>
                  <td>{item.school_from_to || "-"}<div className="muted">{item.reason || "-"}</div></td>
                  <td>{item.letter_number || "-"}</td>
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
        <Modal title={editing ? "Ubah mutasi" : "Catat mutasi"} onClose={() => setOpen(false)}>
          <form onSubmit={save}>
            {!editing ? (
              <Field label="Jenis mutasi">
                <Select value={form.transfer_type} onChange={(e) => setForm({ ...form, transfer_type: e.target.value, student_id: "" })}>
                  <option value="pindah_masuk">Pindah Masuk</option>
                  <option value="pindah_keluar">Pindah Keluar</option>
                </Select>
              </Field>
            ) : null}
            <div className="form-grid">
              <Field label="Tanggal"><Input type="date" value={form.transfer_date} onChange={(e) => setForm({ ...form, transfer_date: e.target.value })} required /></Field>
              <Field label="Nomor surat"><Input value={form.letter_number} onChange={(e) => setForm({ ...form, letter_number: e.target.value })} /></Field>
            </div>
            {!editing && form.transfer_type === "pindah_keluar" ? (
              <Field label="Siswa aktif">
                <Select value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })} required>
                  <option value="">Pilih siswa</option>
                  {activeStudents.map((item) => <option key={item.id} value={item.id}>{item.full_name} · {item.nis}</option>)}
                </Select>
              </Field>
            ) : null}
            {!editing && form.transfer_type === "pindah_masuk" ? (
              <>
                <Field label="Siswa yang sudah ada (opsional)">
                  <Select value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })}>
                    <option value="">Siswa baru</option>
                    {students.map((item) => <option key={item.id} value={item.id}>{item.full_name} · {item.nis} · {item.status}</option>)}
                  </Select>
                </Field>
                {!form.student_id ? (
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
                  </div>
                ) : null}
              </>
            ) : null}
            <Field label={form.transfer_type === "pindah_masuk" ? "Sekolah asal" : "Sekolah tujuan"}>
              <Input value={form.school_from_to} onChange={(e) => setForm({ ...form, school_from_to: e.target.value })} />
            </Field>
            <Field label="Alasan"><Textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Field>
            <Field label="Catatan"><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
            <div className="modal-actions">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit">Simpan</Button>
            </div>
          </form>
        </Modal>
      ) : null}
      {deleting ? (
        <ConfirmDialog
          title="Hapus mutasi"
          message="Hapus catatan mutasi ini? Jika ini pindah keluar, status siswa akan dikembalikan menjadi Aktif."
          onClose={() => setDeleting(null)}
          onConfirm={remove}
        />
      ) : null}
    </>
  );
}
