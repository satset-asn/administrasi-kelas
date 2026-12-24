INSERT INTO class_identity (
  id, school_name, school_logo, school_address, npsn, class_name,
  homeroom_name, homeroom_nip, principal_name, principal_nip, academic_year, semester
) VALUES (
  1,
  'SMP Negeri 4 Cendekia',
  '/logo-sekolah.svg',
  'Jl. Pendidikan No. 12, Kelurahan Sukamaju, Kota Nusantara',
  '20261234',
  'VIII-A',
  'Siti Rahmawati, S.Pd.',
  '198503152010012018',
  'Drs. Bambang Hartono, M.Pd.',
  '196808121994031005',
  '2026/2027',
  'Ganjil'
);

INSERT INTO students (id, nis, nisn, full_name, gender, birth_place, birth_date, religion, address, phone, status) VALUES
(1, '2401', '0081234501', 'Ahmad Fauzan', 'L', 'Bandung', '2012-03-14', 'Islam', 'Jl. Melati No. 8, Sukamaju', '081234560001', 'Aktif'),
(2, '2402', '0081234502', 'Budi Santoso', 'L', 'Cimahi', '2012-07-02', 'Islam', 'Jl. Kenanga No. 3, Sukamaju', '081234560002', 'Aktif'),
(3, '2403', '0081234503', 'Citra Lestari', 'P', 'Bandung', '2012-01-21', 'Islam', 'Jl. Mawar No. 15, Sukamaju', '081234560003', 'Aktif'),
(4, '2404', '0081234504', 'Dewi Anggraini', 'P', 'Garut', '2011-11-09', 'Kristen', 'Jl. Anggrek No. 21, Sukamaju', '081234560004', 'Aktif'),
(5, '2405', '0081234505', 'Eko Prasetyo', 'L', 'Bandung', '2012-05-18', 'Islam', 'Jl. Dahlia No. 6, Sukamaju', '081234560005', 'Aktif'),
(6, '2406', '0081234506', 'Fitri Handayani', 'P', 'Sumedang', '2012-09-30', 'Islam', 'Jl. Cempaka No. 11, Sukamaju', '081234560006', 'Aktif'),
(7, '2407', '0081234507', 'Gilang Ramadhan', 'L', 'Bandung', '2012-04-08', 'Islam', 'Jl. Flamboyan No. 4, Sukamaju', '081234560007', 'Aktif'),
(8, '2408', '0081234508', 'Hana Safitri', 'P', 'Tasikmalaya', '2012-02-12', 'Islam', 'Jl. Teratai No. 19, Sukamaju', '081234560008', 'Aktif'),
(9, '2409', '0081234509', 'Irfan Maulana', 'L', 'Bandung', '2011-12-25', 'Islam', 'Jl. Bougenville No. 7, Sukamaju', '081234560009', 'Aktif'),
(10, '2410', '0081234510', 'Jihan Aulia', 'P', 'Bandung', '2012-06-16', 'Islam', 'Jl. Kamboja No. 2, Sukamaju', '081234560010', 'Aktif'),
(11, '2411', '0081234511', 'Kevin Aditya', 'L', 'Jakarta', '2012-08-03', 'Katolik', 'Jl. Merdeka No. 45, Sukamaju', '081234560011', 'Aktif'),
(12, '2412', '0081234512', 'Laila Nuraini', 'P', 'Bandung', '2012-10-19', 'Islam', 'Jl. Pahlawan No. 9, Sukamaju', '081234560012', 'Pindah Keluar');

INSERT INTO parents (student_id, father_name, father_job, mother_name, mother_job, guardian_name, parent_phone, address) VALUES
(1, 'Hasan Fauzan', 'Wiraswasta', 'Aminah', 'Ibu Rumah Tangga', '', '081298760001', 'Jl. Melati No. 8, Sukamaju'),
(2, 'Dedi Santoso', 'PNS', 'Rina Marlina', 'Guru', '', '081298760002', 'Jl. Kenanga No. 3, Sukamaju'),
(3, 'Agus Lestari', 'Pedagang', 'Sulastri', 'Pedagang', '', '081298760003', 'Jl. Mawar No. 15, Sukamaju'),
(4, 'Yohanes Anggraini', 'Karyawan Swasta', 'Maria Goreti', 'Perawat', '', '081298760004', 'Jl. Anggrek No. 21, Sukamaju'),
(5, 'Joko Prasetyo', 'Sopir', 'Endang Suryani', 'Ibu Rumah Tangga', '', '081298760005', 'Jl. Dahlia No. 6, Sukamaju'),
(6, 'Rahmat Hidayat', 'Petani', 'Neneng Handayani', 'Ibu Rumah Tangga', '', '081298760006', 'Jl. Cempaka No. 11, Sukamaju'),
(7, 'Asep Ramadhan', 'TNI', 'Yuli Astuti', 'Ibu Rumah Tangga', '', '081298760007', 'Jl. Flamboyan No. 4, Sukamaju'),
(8, 'Cecep Saepudin', 'Buruh', 'Imas Safitri', 'Penjahit', '', '081298760008', 'Jl. Teratai No. 19, Sukamaju'),
(9, 'Maman Maulana', 'Wiraswasta', 'Tati Rohayati', 'Ibu Rumah Tangga', '', '081298760009', 'Jl. Bougenville No. 7, Sukamaju'),
(10, 'Ridwan Aulia', 'Dosen', 'Lilis Suryani', 'PNS', '', '081298760010', 'Jl. Kamboja No. 2, Sukamaju'),
(11, 'Antonius Aditya', 'Karyawan Swasta', 'Theresia Wulandari', 'Akuntan', '', '081298760011', 'Jl. Merdeka No. 45, Sukamaju'),
(12, 'Ujang Nuraini', 'Pedagang', 'Siti Aminah', 'Ibu Rumah Tangga', '', '081298760012', 'Jl. Pahlawan No. 9, Sukamaju');

INSERT INTO class_officers (position, student_id, notes, sort_order) VALUES
('Ketua Kelas', 1, 'Memimpin rapat kelas dan koordinasi pengurus.', 1),
('Wakil Ketua', 3, 'Mendampingi ketua kelas.', 2),
('Sekretaris', 4, 'Mencatat notulen dan administrasi kelas.', 3),
('Bendahara', 6, 'Mengelola kas kelas.', 4),
('Seksi Kebersihan', 5, 'Mengatur jadwal piket dan kebersihan.', 5),
('Seksi Keamanan', 7, 'Menjaga ketertiban kelas.', 6),
('Seksi Rohani', 8, 'Mengkoordinasikan kegiatan keagamaan.', 7),
('Seksi Olahraga', 9, 'Mengkoordinasikan kegiatan olahraga.', 8);

INSERT INTO lessons (day, period, start_time, end_time, subject, teacher, notes) VALUES
('Senin', 1, '07.00', '07.40', 'Upacara Bendera', 'Seluruh Guru', 'Lapangan upacara'),
('Senin', 2, '07.40', '08.20', 'Bahasa Indonesia', 'Dra. Nunung Suryani', ''),
('Senin', 3, '08.20', '09.00', 'Bahasa Indonesia', 'Dra. Nunung Suryani', ''),
('Senin', 4, '09.15', '09.55', 'Matematika', 'Asep Hidayat, S.Pd.', ''),
('Senin', 5, '09.55', '10.35', 'Matematika', 'Asep Hidayat, S.Pd.', ''),
('Senin', 6, '10.50', '11.30', 'IPA', 'Rina Kusuma, S.Pd.', 'Praktikum sederhana'),
('Senin', 7, '11.30', '12.10', 'IPA', 'Rina Kusuma, S.Pd.', ''),
('Selasa', 1, '07.00', '07.40', 'Pendidikan Agama', 'Ust. Mahmudin, S.Pd.I.', ''),
('Selasa', 2, '07.40', '08.20', 'Pendidikan Agama', 'Ust. Mahmudin, S.Pd.I.', ''),
('Selasa', 3, '08.20', '09.00', 'Bahasa Inggris', 'Linda Marlina, S.Pd.', ''),
('Selasa', 4, '09.15', '09.55', 'Bahasa Inggris', 'Linda Marlina, S.Pd.', ''),
('Selasa', 5, '09.55', '10.35', 'IPS', 'Dedi Kurniawan, S.Pd.', ''),
('Selasa', 6, '10.50', '11.30', 'IPS', 'Dedi Kurniawan, S.Pd.', ''),
('Selasa', 7, '11.30', '12.10', 'Prakarya', 'Sari Wulandari, S.Pd.', ''),
('Rabu', 1, '07.00', '07.40', 'Matematika', 'Asep Hidayat, S.Pd.', ''),
('Rabu', 2, '07.40', '08.20', 'Matematika', 'Asep Hidayat, S.Pd.', ''),
('Rabu', 3, '08.20', '09.00', 'Bahasa Indonesia', 'Dra. Nunung Suryani', ''),
('Rabu', 4, '09.15', '09.55', 'PJOK', 'Bima Sakti, S.Pd.', 'Pakaian olahraga'),
('Rabu', 5, '09.55', '10.35', 'PJOK', 'Bima Sakti, S.Pd.', ''),
('Rabu', 6, '10.50', '11.30', 'Seni Budaya', 'Yuni Astuti, S.Pd.', ''),
('Rabu', 7, '11.30', '12.10', 'Informatika', 'Fajar Nugroho, S.Kom.', 'Lab komputer'),
('Kamis', 1, '07.00', '07.40', 'IPA', 'Rina Kusuma, S.Pd.', ''),
('Kamis', 2, '07.40', '08.20', 'IPA', 'Rina Kusuma, S.Pd.', ''),
('Kamis', 3, '08.20', '09.00', 'Bahasa Inggris', 'Linda Marlina, S.Pd.', ''),
('Kamis', 4, '09.15', '09.55', 'IPS', 'Dedi Kurniawan, S.Pd.', ''),
('Kamis', 5, '09.55', '10.35', 'PPKn', 'Hendra Wijaya, S.Pd.', ''),
('Kamis', 6, '10.50', '11.30', 'PPKn', 'Hendra Wijaya, S.Pd.', ''),
('Kamis', 7, '11.30', '12.10', 'Bimbingan Konseling', 'Siti Rahmawati, S.Pd.', 'Wali kelas'),
('Jumat', 1, '07.00', '07.40', 'Bahasa Indonesia', 'Dra. Nunung Suryani', ''),
('Jumat', 2, '07.40', '08.20', 'Matematika', 'Asep Hidayat, S.Pd.', ''),
('Jumat', 3, '08.20', '09.00', 'Pendidikan Agama', 'Ust. Mahmudin, S.Pd.I.', ''),
('Jumat', 4, '09.15', '09.55', 'Seni Budaya', 'Yuni Astuti, S.Pd.', ''),
('Jumat', 5, '09.55', '10.35', 'Pramuka', 'Pembina Pramuka', 'Ekstrakurikuler wajib'),
('Sabtu', 1, '07.00', '07.40', 'Literasi Pagi', 'Siti Rahmawati, S.Pd.', 'Membaca 15 menit'),
('Sabtu', 2, '07.40', '08.20', 'Informatika', 'Fajar Nugroho, S.Kom.', ''),
('Sabtu', 3, '08.20', '09.00', 'Bahasa Inggris', 'Linda Marlina, S.Pd.', ''),
('Sabtu', 4, '09.15', '09.55', 'Pengembangan Diri', 'Siti Rahmawati, S.Pd.', 'Refleksi kelas');

INSERT INTO pickets (day, student_id) VALUES
('Senin', 1), ('Senin', 3),
('Selasa', 2), ('Selasa', 4),
('Rabu', 5), ('Rabu', 6),
('Kamis', 7), ('Kamis', 8),
('Jumat', 9), ('Jumat', 10),
('Sabtu', 11), ('Sabtu', 2);

INSERT INTO incidents (incident_date, student_id, category, description, follow_up, status) VALUES
('2026-12-08', 2, 'Kehadiran', 'Budi Santoso terlambat masuk kelas pada jam pertama tanpa keterangan.', 'Diberi pembinaan dan orang tua dihubungi melalui WhatsApp.', 'Selesai'),
('2026-12-15', 5, 'Disiplin', 'Eko Prasetyo tidak membawa buku paket Matematika dan mengganggu teman sebangku.', 'Diberi teguran lisan dan diminta membuat catatan refleksi.', 'Proses'),
('2026-12-18', NULL, 'Sosial', 'Terjadi kesalahpahaman antarsiswa saat kerja kelompok IPA sehingga suasana kelas kurang kondusif.', 'Wali kelas memfasilitasi mediasi dan menyusun kesepakatan kerja kelompok.', 'Selesai');

INSERT INTO activities (activity_date, name, category, person_in_charge, location, description, result) VALUES
('2026-11-28', 'Kerja Bakti Kelas', 'Kebersihan', 'Eko Prasetyo', 'Ruang VIII-A', 'Membersihkan ruang kelas, merapikan mading, dan mencuci jendela.', 'Kelas bersih dan siap digunakan untuk asesmen.'),
('2026-12-05', 'Lomba Cerdas Cermat Antarkelas', 'Akademik', 'Ahmad Fauzan', 'Aula sekolah', 'Tim VIII-A mengikuti lomba cerdas cermat tingkat sekolah.', 'Meraih juara 2 tingkat sekolah.'),
('2026-12-19', 'Refleksi Semester Ganjil', 'Pembinaan', 'Siti Rahmawati, S.Pd.', 'Ruang VIII-A', 'Siswa menuliskan capaian belajar dan target perbaikan semester depan.', 'Setiap siswa memiliki catatan refleksi pribadi.');

INSERT INTO transfers (transfer_type, transfer_date, student_id, student_name, nis, school_from_to, reason, letter_number, notes) VALUES
('pindah_masuk', '2026-10-12', 11, 'Kevin Aditya', '2411', 'SMP Harapan Bangsa Jakarta', 'Orang tua pindah tugas ke Kota Nusantara.', '421.2/118/SMP-HB/2026', 'Siswa diterima dan diaktifkan di kelas VIII-A.'),
('pindah_keluar', '2026-11-20', 12, 'Laila Nuraini', '2412', 'SMP Negeri 1 Cirebon', 'Mengikuti kepindahan orang tua.', '421.2/207/SMPN4/2026', 'Status siswa diperbarui menjadi Pindah Keluar.');

SELECT setval('students_id_seq', (SELECT MAX(id) FROM students));
SELECT setval('parents_id_seq', (SELECT MAX(id) FROM parents));
SELECT setval('class_officers_id_seq', (SELECT MAX(id) FROM class_officers));
SELECT setval('lessons_id_seq', (SELECT MAX(id) FROM lessons));
SELECT setval('pickets_id_seq', (SELECT MAX(id) FROM pickets));
SELECT setval('incidents_id_seq', (SELECT MAX(id) FROM incidents));
SELECT setval('activities_id_seq', (SELECT MAX(id) FROM activities));
SELECT setval('transfers_id_seq', (SELECT MAX(id) FROM transfers));
