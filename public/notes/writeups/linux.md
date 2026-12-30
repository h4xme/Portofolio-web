---
title: Membaca log dengan journalctl
summary: Telusuri kegagalan layanan Linux dengan menyaring log berdasarkan nama dan waktu, lalu periksa pesan kesalahan pertama.
date: 2026-12-12
category: Linux
difficulty: Easy
event: Catatan lab
tags: [systemd, terminal]
---
Kalau sebuah layanan lokal gagal berjalan, aku mulai dari pesan terakhir yang ditulis layanan itu.

## Batasi hasil ke satu layanan

Contoh ini mengambil dua puluh entri terakhir dari layanan bernama demo.

```sh
journalctl -u demo.service -n 20 --no-pager
```

## Periksa waktu kejadian

Tambahkan `--since today` untuk membatasi hasil ke hari ini. Cocokkan waktu pesan pertama dengan perubahan konfigurasi terakhir.

## Baca dari kesalahan pertama

Misalnya log aplikasi latihan berisi tiga pesan berikut.

```text
09:12:04 demo: loading settings from config.json
09:12:04 demo: JSON error on line 8
09:12:04 systemd: demo.service failed
```

Baris terakhir merangkum kegagalan. Baris kedua memberi petunjuk yang bisa langsung diperiksa. Dari folder proyek, cek format file contoh dengan parser bawaan Python.

```sh
python3 -m json.tool config.json
```

Kalau parser menunjuk baris kedelapan, periksa juga akhir baris ketujuh. Koma yang hilang bisa baru terlihat ketika parser mulai membaca properti berikutnya.

## Verifikasi

Setelah memperbaiki contoh dan menjalankan kembali aplikasinya, baca entri terbaru. Cocokkan waktunya agar pesan lama tidak disalahartikan sebagai kegagalan baru.

Rujukan: [Manual journalctl](https://man7.org/linux/man-pages/man1/journalctl.1.html).
