import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDate, genderLabel } from "./client";
import type {
  Activity,
  ClassIdentity,
  Incident,
  Lesson,
  Officer,
  ParentRecord,
  Picket,
  Student,
  Transfer,
} from "./types";

export type ReportPayload = {
  identity: ClassIdentity;
  stats: { active: number; male: number; female: number; transferred_in: number; transferred_out: number };
  students: Student[];
  parents: ParentRecord[];
  officers: Officer[];
  lessons: Lesson[];
  pickets: Picket[];
  incidents: Incident[];
  activities: Activity[];
  transfers: Transfer[];
};

async function logoDataUrl(src?: string | null): Promise<string | null> {
  if (!src) return null;
  if (src.startsWith("data:image/")) return src;
  try {
    const response = await fetch(src);
    const blob = await response.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function addLetterhead(doc: jsPDF, identity: ClassIdentity, title: string, logo?: string | null) {
  if (logo?.startsWith("data:image/png") || logo?.startsWith("data:image/jpeg") || logo?.startsWith("data:image/jpg")) {
    try {
      doc.addImage(logo, logo.includes("png") ? "PNG" : "JPEG", 14, 10, 18, 18);
    } catch {
      // SVG or unsupported image: skip drawing
    }
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(identity.school_name, 105, 16, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(identity.school_address || "", 105, 22, { align: "center" });
  doc.text(
    `NPSN ${identity.npsn || "-"}  ·  Kelas ${identity.class_name}  ·  ${identity.academic_year}  ·  Semester ${identity.semester}`,
    105,
    27,
    { align: "center" },
  );
  doc.setDrawColor(15, 61, 62);
  doc.setLineWidth(0.6);
  doc.line(14, 31, 196, 31);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(title, 105, 39, { align: "center" });
}

function addSignatures(doc: jsPDF, identity: ClassIdentity, y: number) {
  const pageHeight = doc.internal.pageSize.getHeight();
  const top = y > pageHeight - 50 ? 40 : y;
  if (y > pageHeight - 50) doc.addPage();
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Mengetahui,", 40, top, { align: "center" });
  doc.text("Kepala Sekolah", 40, top + 5, { align: "center" });
  doc.text(identity.principal_name || "................................", 40, top + 28, { align: "center" });
  doc.text(`NIP ${identity.principal_nip || "-"}`, 40, top + 33, { align: "center" });
  doc.text("Wali Kelas", 160, top + 5, { align: "center" });
  doc.text(identity.homeroom_name || "................................", 160, top + 28, { align: "center" });
  doc.text(`NIP ${identity.homeroom_nip || "-"}`, 160, top + 33, { align: "center" });
}

function lastY(doc: jsPDF) {
  return ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 44) + 10;
}

export async function downloadReportPdf(
  kind: "profil" | "siswa" | "laporan",
  data: ReportPayload,
) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const logo = await logoDataUrl(data.identity.school_logo);
  const titles = {
    profil: "PROFIL KELAS LENGKAP",
    siswa: "LAPORAN DATA SISWA DAN ORANG TUA",
    laporan: "LAPORAN KEJADIAN, KEGIATAN, DAN MUTASI SISWA",
  };
  addLetterhead(doc, data.identity, titles[kind], logo);

  if (kind === "profil") {
    autoTable(doc, {
      startY: 44,
      head: [["Ringkasan", "Keterangan"]],
      body: [
        ["Wali kelas", `${data.identity.homeroom_name} (NIP ${data.identity.homeroom_nip || "-"})`],
        ["Siswa aktif", String(data.stats.active)],
        ["Laki-laki", String(data.stats.male)],
        ["Perempuan", String(data.stats.female)],
        ["Mutasi masuk", String(data.stats.transferred_in)],
        ["Mutasi keluar", String(data.stats.transferred_out)],
      ],
    });
    autoTable(doc, {
      startY: lastY(doc),
      head: [["Jabatan", "Nama Siswa"]],
      body: data.officers.map((item) => [item.position, item.student_name || "-"]),
    });
    autoTable(doc, {
      startY: lastY(doc),
      head: [["Hari", "Jam", "Waktu", "Mata Pelajaran", "Guru"]],
      body: data.lessons.map((item) => [
        item.day,
        String(item.period),
        `${item.start_time}-${item.end_time}`,
        item.subject,
        item.teacher,
      ]),
    });
    autoTable(doc, {
      startY: lastY(doc),
      head: [["Hari", "Petugas Piket"]],
      body: data.pickets.map((item) => [item.day, item.student_name || "-"]),
    });
  }

  if (kind === "siswa") {
    autoTable(doc, {
      startY: 44,
      head: [["NIS", "Nama", "JK", "TTL", "Status"]],
      body: data.students.map((item) => [
        item.nis,
        item.full_name,
        genderLabel(item.gender),
        `${item.birth_place || "-"}, ${formatDate(item.birth_date)}`,
        item.status,
      ]),
      styles: { fontSize: 8 },
    });
    autoTable(doc, {
      startY: lastY(doc),
      head: [["Siswa", "Ayah", "Ibu", "Wali", "Telepon"]],
      body: data.parents.map((item) => [
        item.student_name || "-",
        item.father_name || "-",
        item.mother_name || "-",
        item.guardian_name || "-",
        item.parent_phone || "-",
      ]),
      styles: { fontSize: 8 },
    });
  }

  if (kind === "laporan") {
    autoTable(doc, {
      startY: 44,
      head: [["Tanggal", "Siswa", "Kategori", "Uraian", "Status"]],
      body: data.incidents.map((item) => [
        formatDate(item.incident_date),
        item.student_name || "Kelas",
        item.category,
        item.description,
        item.status,
      ]),
      styles: { fontSize: 8 },
    });
    autoTable(doc, {
      startY: lastY(doc),
      head: [["Tanggal", "Kegiatan", "PJ", "Hasil"]],
      body: data.activities.map((item) => [
        formatDate(item.activity_date),
        item.name,
        item.person_in_charge || "-",
        item.result || item.description || "-",
      ]),
      styles: { fontSize: 8 },
    });
    autoTable(doc, {
      startY: lastY(doc),
      head: [["Tanggal", "Jenis", "Siswa", "Asal/Tujuan", "Surat"]],
      body: data.transfers.map((item) => [
        formatDate(item.transfer_date),
        item.transfer_type === "pindah_masuk" ? "Pindah Masuk" : "Pindah Keluar",
        item.student_name,
        item.school_from_to || "-",
        item.letter_number || "-",
      ]),
      styles: { fontSize: 8 },
    });
  }

  addSignatures(doc, data.identity, lastY(doc) + 8);
  const filename = {
    profil: "profil-kelas.pdf",
    siswa: "laporan-siswa-orang-tua.pdf",
    laporan: "laporan-kejadian-kegiatan-mutasi.pdf",
  }[kind];
  doc.save(filename);
}
