import ExcelJS from "exceljs";
import {
  getIdentity,
  listActivities,
  listIncidents,
  listLessons,
  listOfficers,
  listParents,
  listPickets,
  listStudents,
  listTransfers,
} from "./queries";

export const MODULES = [
  "identitas",
  "siswa",
  "orang-tua",
  "pengurus",
  "jadwal",
  "piket",
  "kejadian",
  "kegiatan",
  "mutasi",
] as const;

export type ExcelModule = (typeof MODULES)[number] | "all";

function styleHeader(sheet: ExcelJS.Worksheet) {
  const row = sheet.getRow(1);
  row.font = { bold: true, color: { argb: "FFFFFFFF" } };
  row.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF0F3D3E" },
  };
  row.alignment = { vertical: "middle" };
  sheet.views = [{ state: "frozen", ySplit: 1 }];
}

async function addIdentity(workbook: ExcelJS.Workbook) {
  const identity = await getIdentity();
  const sheet = workbook.addWorksheet("Identitas");
  sheet.columns = [
    { header: "Kolom", key: "kolom", width: 28 },
    { header: "Nilai", key: "nilai", width: 60 },
  ];
  const rows = [
    ["Nama Sekolah", identity.school_name],
    ["Alamat", identity.school_address],
    ["NPSN", identity.npsn],
    ["Kelas", identity.class_name],
    ["Wali Kelas", identity.homeroom_name],
    ["NIP Wali Kelas", identity.homeroom_nip],
    ["Kepala Sekolah", identity.principal_name],
    ["NIP Kepala Sekolah", identity.principal_nip],
    ["Tahun Pelajaran", identity.academic_year],
    ["Semester", identity.semester],
  ];
  rows.forEach(([kolom, nilai]) => sheet.addRow({ kolom, nilai }));
  styleHeader(sheet);
}

async function addStudents(workbook: ExcelJS.Workbook) {
  const students = await listStudents();
  const sheet = workbook.addWorksheet("Siswa");
  sheet.columns = [
    { header: "NIS", key: "nis", width: 12 },
    { header: "NISN", key: "nisn", width: 16 },
    { header: "Nama Lengkap", key: "full_name", width: 28 },
    { header: "Jenis Kelamin", key: "gender", width: 14 },
    { header: "Tempat Lahir", key: "birth_place", width: 18 },
    { header: "Tanggal Lahir", key: "birth_date", width: 16 },
    { header: "Agama", key: "religion", width: 14 },
    { header: "Alamat", key: "address", width: 36 },
    { header: "No HP", key: "phone", width: 16 },
    { header: "Status", key: "status", width: 16 },
  ];
  students.forEach((item) => sheet.addRow(item));
  styleHeader(sheet);
}

async function addParents(workbook: ExcelJS.Workbook) {
  const parents = await listParents();
  const sheet = workbook.addWorksheet("Orang Tua");
  sheet.columns = [
    { header: "NIS", key: "nis", width: 12 },
    { header: "Nama Siswa", key: "student_name", width: 28 },
    { header: "Nama Ayah", key: "father_name", width: 24 },
    { header: "Pekerjaan Ayah", key: "father_job", width: 20 },
    { header: "Nama Ibu", key: "mother_name", width: 24 },
    { header: "Pekerjaan Ibu", key: "mother_job", width: 20 },
    { header: "Nama Wali", key: "guardian_name", width: 24 },
    { header: "Telepon Orang Tua", key: "parent_phone", width: 18 },
    { header: "Alamat", key: "address", width: 36 },
  ];
  parents.forEach((item) => sheet.addRow(item));
  styleHeader(sheet);
}

async function addOfficers(workbook: ExcelJS.Workbook) {
  const officers = await listOfficers();
  const sheet = workbook.addWorksheet("Pengurus");
  sheet.columns = [
    { header: "Jabatan", key: "position", width: 22 },
    { header: "Nama Siswa", key: "student_name", width: 28 },
    { header: "Catatan", key: "notes", width: 40 },
  ];
  officers.forEach((item) => sheet.addRow(item));
  styleHeader(sheet);
}

async function addLessons(workbook: ExcelJS.Workbook) {
  const lessons = await listLessons();
  const sheet = workbook.addWorksheet("Jadwal Pelajaran");
  sheet.columns = [
    { header: "Hari", key: "day", width: 12 },
    { header: "Jam Ke", key: "period", width: 10 },
    { header: "Mulai", key: "start_time", width: 10 },
    { header: "Selesai", key: "end_time", width: 10 },
    { header: "Mata Pelajaran", key: "subject", width: 24 },
    { header: "Guru Pengampu", key: "teacher", width: 28 },
    { header: "Catatan", key: "notes", width: 28 },
  ];
  lessons.forEach((item) => sheet.addRow(item));
  styleHeader(sheet);
}

async function addPickets(workbook: ExcelJS.Workbook) {
  const pickets = await listPickets();
  const sheet = workbook.addWorksheet("Jadwal Piket");
  sheet.columns = [
    { header: "Hari", key: "day", width: 12 },
    { header: "NIS", key: "nis", width: 12 },
    { header: "Nama Siswa", key: "student_name", width: 28 },
  ];
  pickets.forEach((item) => sheet.addRow(item));
  styleHeader(sheet);
}

async function addIncidents(workbook: ExcelJS.Workbook) {
  const incidents = await listIncidents();
  const sheet = workbook.addWorksheet("Kejadian");
  sheet.columns = [
    { header: "Tanggal", key: "incident_date", width: 14 },
    { header: "Siswa", key: "student_name", width: 24 },
    { header: "Kategori", key: "category", width: 14 },
    { header: "Uraian", key: "description", width: 50 },
    { header: "Tindak Lanjut", key: "follow_up", width: 40 },
    { header: "Status", key: "status", width: 12 },
  ];
  incidents.forEach((item) =>
    sheet.addRow({ ...item, student_name: item.student_name || "Kelas" }),
  );
  styleHeader(sheet);
}

async function addActivities(workbook: ExcelJS.Workbook) {
  const activities = await listActivities();
  const sheet = workbook.addWorksheet("Kegiatan");
  sheet.columns = [
    { header: "Tanggal", key: "activity_date", width: 14 },
    { header: "Nama Kegiatan", key: "name", width: 28 },
    { header: "Kategori", key: "category", width: 16 },
    { header: "Penanggung Jawab", key: "person_in_charge", width: 24 },
    { header: "Lokasi", key: "location", width: 20 },
    { header: "Uraian", key: "description", width: 40 },
    { header: "Hasil", key: "result", width: 40 },
  ];
  activities.forEach((item) => sheet.addRow(item));
  styleHeader(sheet);
}

async function addTransfers(workbook: ExcelJS.Workbook) {
  const transfers = await listTransfers();
  const sheet = workbook.addWorksheet("Mutasi");
  sheet.columns = [
    { header: "Jenis", key: "transfer_type", width: 16 },
    { header: "Tanggal", key: "transfer_date", width: 14 },
    { header: "NIS", key: "nis", width: 12 },
    { header: "Nama Siswa", key: "student_name", width: 24 },
    { header: "Asal / Tujuan", key: "school_from_to", width: 28 },
    { header: "Alasan", key: "reason", width: 36 },
    { header: "Nomor Surat", key: "letter_number", width: 24 },
    { header: "Catatan", key: "notes", width: 36 },
  ];
  transfers.forEach((item) => sheet.addRow(item));
  styleHeader(sheet);
}

export async function buildWorkbook(moduleName: ExcelModule) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Administrasi Kelas Digital";
  workbook.created = new Date();
  const adders: Record<string, (wb: ExcelJS.Workbook) => Promise<void>> = {
    identitas: addIdentity,
    siswa: addStudents,
    "orang-tua": addParents,
    pengurus: addOfficers,
    jadwal: addLessons,
    piket: addPickets,
    kejadian: addIncidents,
    kegiatan: addActivities,
    mutasi: addTransfers,
  };
  if (moduleName === "all") {
    for (const name of MODULES) await adders[name](workbook);
  } else {
    await adders[moduleName](workbook);
  }
  return workbook;
}

export async function buildStudentTemplate() {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Siswa dan Orang Tua");
  sheet.columns = [
    { header: "NIS", key: "nis", width: 12 },
    { header: "NISN", key: "nisn", width: 16 },
    { header: "Nama Lengkap", key: "full_name", width: 28 },
    { header: "Jenis Kelamin", key: "gender", width: 14 },
    { header: "Tempat Lahir", key: "birth_place", width: 18 },
    { header: "Tanggal Lahir", key: "birth_date", width: 16 },
    { header: "Agama", key: "religion", width: 14 },
    { header: "Alamat", key: "address", width: 36 },
    { header: "No HP", key: "phone", width: 16 },
    { header: "Status", key: "status", width: 16 },
    { header: "Nama Ayah", key: "father_name", width: 24 },
    { header: "Pekerjaan Ayah", key: "father_job", width: 20 },
    { header: "Nama Ibu", key: "mother_name", width: 24 },
    { header: "Pekerjaan Ibu", key: "mother_job", width: 20 },
    { header: "Nama Wali", key: "guardian_name", width: 24 },
    { header: "Telepon Orang Tua", key: "parent_phone", width: 18 },
    { header: "Alamat Orang Tua", key: "parent_address", width: 36 },
  ];
  sheet.addRow({
    nis: "2413",
    nisn: "0081234513",
    full_name: "Contoh Nama Siswa",
    gender: "L",
    birth_place: "Bandung",
    birth_date: "2012-01-15",
    agama: "Islam",
    address: "Jl. Contoh No. 1",
    phone: "081200000000",
    status: "Aktif",
    father_name: "Nama Ayah",
    father_job: "Wiraswasta",
    mother_name: "Nama Ibu",
    mother_job: "Ibu Rumah Tangga",
    guardian_name: "",
    parent_phone: "081211111111",
    parent_address: "Jl. Contoh No. 1",
  });
  // fix religion key
  sheet.getRow(2).getCell(7).value = "Islam";
  styleHeader(sheet);
  const note = workbook.addWorksheet("Petunjuk");
  note.getColumn(1).width = 90;
  note.addRow(["Petunjuk impor Data Siswa dan Orang Tua"]);
  note.addRow(["1. Isi lembar Siswa dan Orang Tua mulai baris kedua."]);
  note.addRow(["2. NIS wajib unik. Jika NIS sudah ada, data siswa dan orang tua akan diperbarui."]);
  note.addRow(["3. Jenis Kelamin diisi L atau P."]);
  note.addRow(["4. Status diisi Aktif atau Pindah Keluar."]);
  note.addRow(["5. Tanggal lahir ditulis YYYY-MM-DD."]);
  note.addRow(["6. Hapus baris contoh sebelum mengunggah data sungguhan."]);
  return workbook;
}

function cellText(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) {
    const year = value.getUTCFullYear();
    const month = String(value.getUTCMonth() + 1).padStart(2, "0");
    const day = String(value.getUTCDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  if (typeof value === "object") {
    if ("text" in value && typeof value.text === "string") return value.text.trim();
    if ("result" in value) return cellText(value.result as ExcelJS.CellValue);
    if ("richText" in value && Array.isArray(value.richText)) {
      return value.richText.map((part) => part.text).join("").trim();
    }
  }
  return String(value).trim();
}

function excelSerialToDate(serial: number): string {
  const utc = Date.UTC(1899, 11, 30) + serial * 86400000;
  const date = new Date(utc);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export type ImportRow = {
  row: number;
  nis: string;
  nisn: string;
  full_name: string;
  gender: string;
  birth_place: string;
  birth_date: string;
  religion: string;
  address: string;
  phone: string;
  status: string;
  father_name: string;
  father_job: string;
  mother_name: string;
  mother_job: string;
  guardian_name: string;
  parent_phone: string;
  parent_address: string;
};

export async function parseStudentWorkbook(buffer: Buffer): Promise<ImportRow[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as unknown as ArrayBuffer);
  const sheet =
    workbook.getWorksheet("Siswa dan Orang Tua") ||
    workbook.getWorksheet("Siswa") ||
    workbook.worksheets[0];
  if (!sheet) throw new Error("Berkas Excel tidak memiliki lembar data.");

  const headerMap = new Map<string, number>();
  sheet.getRow(1).eachCell((cell, col) => {
    headerMap.set(cellText(cell.value).toLowerCase(), col);
  });

  const col = (...names: string[]) => {
    for (const name of names) {
      const found = headerMap.get(name.toLowerCase());
      if (found) return found;
    }
    return 0;
  };

  const idx = {
    nis: col("nis"),
    nisn: col("nisn"),
    full_name: col("nama lengkap", "nama"),
    gender: col("jenis kelamin", "jk"),
    birth_place: col("tempat lahir"),
    birth_date: col("tanggal lahir"),
    religion: col("agama"),
    address: col("alamat"),
    phone: col("no hp", "telepon", "hp"),
    status: col("status"),
    father_name: col("nama ayah"),
    father_job: col("pekerjaan ayah"),
    mother_name: col("nama ibu"),
    mother_job: col("pekerjaan ibu"),
    guardian_name: col("nama wali"),
    parent_phone: col("telepon orang tua", "whatsapp orang tua"),
    parent_address: col("alamat orang tua"),
  };

  if (!idx.nis || !idx.full_name || !idx.gender) {
    throw new Error("Kolom NIS, Nama Lengkap, dan Jenis Kelamin wajib ada.");
  }

  const rows: ImportRow[] = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const read = (index: number) => (index ? cellText(row.getCell(index).value) : "");
    const nis = read(idx.nis);
    const fullName = read(idx.full_name);
    if (!nis && !fullName) return;
    let birth = read(idx.birth_date);
    const rawBirth = idx.birth_date ? row.getCell(idx.birth_date).value : null;
    if (typeof rawBirth === "number") birth = excelSerialToDate(rawBirth);
    rows.push({
      row: rowNumber,
      nis,
      nisn: read(idx.nisn),
      full_name: fullName,
      gender: read(idx.gender).toUpperCase(),
      birth_place: read(idx.birth_place),
      birth_date: birth,
      religion: read(idx.religion),
      address: read(idx.address),
      phone: read(idx.phone),
      status: read(idx.status) || "Aktif",
      father_name: read(idx.father_name),
      father_job: read(idx.father_job),
      mother_name: read(idx.mother_name),
      mother_job: read(idx.mother_job),
      guardian_name: read(idx.guardian_name),
      parent_phone: read(idx.parent_phone),
      parent_address: read(idx.parent_address),
    });
  });
  return rows;
}
