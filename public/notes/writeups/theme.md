---
title: Menyimpan pilihan tema di browser
summary: Simpan pilihan tema terang atau gelap dengan localStorage dan pastikan tombol tetap bekerja saat browser membatasi penyimpanan.
category: Web
event: JavaScript
date: 2026-10-02
difficulty: Easy
tags: [localStorage]
---
Simpan pilihan pengguna saat tombol tema ditekan. Saat halaman dibuka lagi, baca nilai yang sama.

```js
localStorage.setItem('theme', 'light')
const light = localStorage.getItem('theme') === 'light'
```

Jika browser membatasi penyimpanan, biarkan tombol tetap berfungsi untuk halaman yang sedang dibuka.

## Uji lewat situs ini

1. Jika tema masih gelap, tekan Light di navigasi. Di ponsel, ketuk ikon matahari di sebelah Menu.
2. Muat ulang halaman ini. Tema terang seharusnya kembali.
3. Pilih Dark atau ikon bulan, lalu buka halaman Projects. Latar gelap seharusnya tetap aktif.

## Ketika penyimpanan gagal

Ubah tampilan sebelum mencoba menyimpan. Jika penyimpanan ditolak, tombol tetap berguna sampai halaman dimuat ulang.

```js
function pilihTema(tema) {
  document.documentElement.dataset.theme = tema
  try {
    localStorage.setItem("theme", tema)
  } catch {
    console.info("Tema hanya berlaku untuk halaman ini")
  }
}
```

Contoh di atas menggunakan atribut data untuk menerapkan tema lewat CSS. Pada komponen React, nilai yang sama bisa disimpan di state. Saat membaca preferensi awal, tangani kegagalan akses dengan cara serupa.

Rujukan: [MDN tentang localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).
