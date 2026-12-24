# Administrasi Kelas Digital

Aplikasi administrasi kelas untuk wali kelas. Data tersimpan di database dan tetap ada setelah peramban ditutup.

## Fitur

- Dashboard ringkasan kelas
- Identitas kelas dan wali kelas
- Data siswa dan orang tua
- Pengurus kelas, jadwal pelajaran, dan jadwal piket
- Catatan kejadian, kegiatan, dan mutasi siswa
- Cetak laporan serta unduh PDF
- Impor dan ekspor Excel

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Jika `DATABASE_URL` tidak diatur, aplikasi memakai PGlite di folder `.pglite/`.

Data contoh sekolah Indonesia diisi otomatis saat database masih kosong.
