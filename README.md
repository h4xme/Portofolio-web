# Mori Portfolio

Gunakan Node.js 24. Jalankan `npm ci` untuk instalasi bersih, lalu `npm run dev` dan buka http://localhost:3000. Untuk produksi jalankan `npm test`, `npm run build`, dan `npm start`.

## Mengubah situs

Edit `site.json` untuk mengatur identitas, warna, navigasi, teks tombol, kontak, ticker, dan urutan halaman. Ganti email contoh, lokasi, dan status sebelum publikasi.

- Urutan `pages` menentukan navigasi. Gunakan `menu: false` untuk menyembunyikan tautan dan `hidden: true` untuk menonaktifkan halaman. Pertahankan slug koleksi agar tautan kembali tetap bekerja.
- Urutan `sections` menentukan isi halaman. Jenis tersedia adalah hero, text, writeups, projects, dan achievements. Bagian bisa diberi `accent`, `hidden`, atau `href`. Untuk daftar, gunakan `layout: "grid"` atau hilangkan untuk baris. Hapus `limit` dari daftar baris untuk menampilkan seluruh koleksi dan pencarian.
- Pada hero, `facts` berisi label dan nilai. Teks `{time}` mengikuti zona waktu `timezone`. Ganti singkatan WIB secara terpisah jika zona berubah.
- Bagian Contact dan footer memakai daftar `links` yang sama. Isi `href` dengan `mailto:nama@example.com`, `https://www.instagram.com/username/`, atau `https://www.linkedin.com/in/username/` sesuai akunmu. Kosongkan `href` untuk menyembunyikan satu kontak. Profil sosial tetap tampil tanpa email.
- Gunakan `orbit: true` pada bagian `text` untuk menampilkan orbit Mori. Daftar `skills` di tingkat atas dipakai bersama oleh beranda dan About. Gunakan nama singkat agar label tetap terbaca di ponsel.
- Isi `summary` pada halaman atau artikel untuk deskripsi hasil pencarian. Pada proyek, `summary` juga muncul di beranda. Pasangkan `href` dengan `linkLabel` untuk memberi nama tautan proyek.

## Menulis artikel

Salin satu file di `public/notes/writeups`, `public/notes/projects`, atau `public/notes/achievements`. Nama file memakai huruf kecil, angka dan tanda hubung. Contoh `public/notes/writeups/catatan-baru.md` menghasilkan `/writeups/catatan-baru`.

```md
---
title: Catatan baru
date: 2026-12-28
category: Web
difficulty: Easy
event: Latihan
tags: [css, layout]
---

## Pengantar

Tulis isi di sini.
```

Judul dan tanggal wajib. Gunakan `cover: /gambar.webp` untuk gambar di folder public dan `alt` untuk keterangannya. Gambar artikel dapat ditulis dengan sintaks Markdown biasa. Muat ulang halaman saat pengembangan dan build ulang untuk produksi.

Semua file di public dapat diunduh langsung. Simpan draf dan informasi pribadi di luar folder tersebut. Aplikasi aktif tidak memerlukan CMS atau variabel lingkungan. Folder optional/studio hanya arsip konfigurasi lama.
