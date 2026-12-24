CREATE TABLE class_identity (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  school_name TEXT NOT NULL,
  school_logo TEXT,
  school_address TEXT NOT NULL DEFAULT '',
  npsn TEXT NOT NULL DEFAULT '',
  class_name TEXT NOT NULL,
  homeroom_name TEXT NOT NULL,
  homeroom_nip TEXT NOT NULL DEFAULT '',
  principal_name TEXT NOT NULL DEFAULT '',
  principal_nip TEXT NOT NULL DEFAULT '',
  academic_year TEXT NOT NULL,
  semester TEXT NOT NULL CHECK (semester IN ('Ganjil', 'Genap')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE students (
  id SERIAL PRIMARY KEY,
  nis TEXT NOT NULL UNIQUE,
  nisn TEXT NOT NULL DEFAULT '',
  full_name TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('L', 'P')),
  birth_place TEXT NOT NULL DEFAULT '',
  birth_date DATE,
  religion TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Pindah Keluar')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE parents (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL UNIQUE REFERENCES students(id) ON DELETE CASCADE,
  father_name TEXT NOT NULL DEFAULT '',
  father_job TEXT NOT NULL DEFAULT '',
  mother_name TEXT NOT NULL DEFAULT '',
  mother_job TEXT NOT NULL DEFAULT '',
  guardian_name TEXT NOT NULL DEFAULT '',
  parent_phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE class_officers (
  id SERIAL PRIMARY KEY,
  position TEXT NOT NULL UNIQUE,
  student_id INTEGER REFERENCES students(id) ON DELETE SET NULL,
  notes TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE lessons (
  id SERIAL PRIMARY KEY,
  day TEXT NOT NULL CHECK (day IN ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu')),
  period INTEGER NOT NULL CHECK (period >= 1 AND period <= 12),
  start_time TEXT NOT NULL DEFAULT '',
  end_time TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL,
  teacher TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  UNIQUE (day, period)
);

CREATE TABLE pickets (
  id SERIAL PRIMARY KEY,
  day TEXT NOT NULL CHECK (day IN ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu')),
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  UNIQUE (day, student_id)
);

CREATE TABLE incidents (
  id SERIAL PRIMARY KEY,
  incident_date DATE NOT NULL,
  student_id INTEGER REFERENCES students(id) ON DELETE SET NULL,
  category TEXT NOT NULL CHECK (category IN ('Disiplin', 'Akademik', 'Sosial', 'Kehadiran', 'Lainnya')),
  description TEXT NOT NULL,
  follow_up TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Proses' CHECK (status IN ('Proses', 'Selesai')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE activities (
  id SERIAL PRIMARY KEY,
  activity_date DATE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  person_in_charge TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  result TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE transfers (
  id SERIAL PRIMARY KEY,
  transfer_type TEXT NOT NULL CHECK (transfer_type IN ('pindah_masuk', 'pindah_keluar')),
  transfer_date DATE NOT NULL,
  student_id INTEGER REFERENCES students(id) ON DELETE SET NULL,
  student_name TEXT NOT NULL,
  nis TEXT NOT NULL DEFAULT '',
  school_from_to TEXT NOT NULL DEFAULT '',
  reason TEXT NOT NULL DEFAULT '',
  letter_number TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX students_status_idx ON students (status);
CREATE INDEX students_gender_idx ON students (gender);
CREATE INDEX lessons_day_idx ON lessons (day, period);
CREATE INDEX pickets_day_idx ON pickets (day);
CREATE INDEX incidents_date_idx ON incidents (incident_date DESC);
CREATE INDEX activities_date_idx ON activities (activity_date DESC);
CREATE INDEX transfers_date_idx ON transfers (transfer_date DESC);
