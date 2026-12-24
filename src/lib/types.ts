export const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"] as const;
export type DayName = (typeof DAYS)[number];

export const GENDERS = ["L", "P"] as const;
export const STUDENT_STATUSES = ["Aktif", "Pindah Keluar"] as const;
export const SEMESTERS = ["Ganjil", "Genap"] as const;
export const INCIDENT_CATEGORIES = [
  "Disiplin",
  "Akademik",
  "Sosial",
  "Kehadiran",
  "Lainnya",
] as const;
export const INCIDENT_STATUSES = ["Proses", "Selesai"] as const;
export const TRANSFER_TYPES = ["pindah_masuk", "pindah_keluar"] as const;

export type ClassIdentity = {
  id: number;
  school_name: string;
  school_logo: string | null;
  school_address: string;
  npsn: string;
  class_name: string;
  homeroom_name: string;
  homeroom_nip: string;
  principal_name: string;
  principal_nip: string;
  academic_year: string;
  semester: string;
  updated_at: string;
};

export type Student = {
  id: number;
  nis: string;
  nisn: string;
  full_name: string;
  gender: "L" | "P";
  birth_place: string;
  birth_date: string | null;
  religion: string;
  address: string;
  phone: string;
  status: "Aktif" | "Pindah Keluar";
  created_at: string;
  updated_at: string;
};

export type ParentRecord = {
  id: number;
  student_id: number;
  father_name: string;
  father_job: string;
  mother_name: string;
  mother_job: string;
  guardian_name: string;
  parent_phone: string;
  address: string;
  updated_at: string;
  student_name?: string;
  nis?: string;
  student_status?: string;
};

export type Officer = {
  id: number;
  position: string;
  student_id: number | null;
  notes: string;
  sort_order: number;
  student_name?: string | null;
  student_status?: string | null;
};

export type Lesson = {
  id: number;
  day: DayName;
  period: number;
  start_time: string;
  end_time: string;
  subject: string;
  teacher: string;
  notes: string;
};

export type Picket = {
  id: number;
  day: DayName;
  student_id: number;
  student_name?: string;
  nis?: string;
  student_status?: string;
};

export type Incident = {
  id: number;
  incident_date: string;
  student_id: number | null;
  category: string;
  description: string;
  follow_up: string;
  status: "Proses" | "Selesai";
  created_at: string;
  student_name?: string | null;
};

export type Activity = {
  id: number;
  activity_date: string;
  name: string;
  category: string;
  person_in_charge: string;
  location: string;
  description: string;
  result: string;
  created_at: string;
};

export type Transfer = {
  id: number;
  transfer_type: "pindah_masuk" | "pindah_keluar";
  transfer_date: string;
  student_id: number | null;
  student_name: string;
  nis: string;
  school_from_to: string;
  reason: string;
  letter_number: string;
  notes: string;
  created_at: string;
};

export type DashboardData = {
  identity: ClassIdentity;
  stats: {
    active: number;
    male: number;
    female: number;
    transferred_in: number;
    transferred_out: number;
  };
  officers: Officer[];
  today_name: string;
  today_lessons: Lesson[];
  today_pickets: Picket[];
  recent_incidents: Incident[];
  recent_activities: Activity[];
};
