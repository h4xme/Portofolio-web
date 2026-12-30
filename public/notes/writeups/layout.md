---
title: Tipografi responsif dengan clamp()
summary: Atur ukuran judul dengan clamp() di CSS, uji batas minimum dan maksimum, lalu periksa pemenggalan kata pada layar kecil.
date: 2026-11-08
category: Web
difficulty: Easy
event: CSS
tags: [typography, layout]
---
Satu deklarasi CSS bisa menjaga judul tetap terbaca di ponsel tanpa membuatnya terlalu besar di monitor lebar.

```css
h1 { font-size: clamp(3rem, 11vw, 10rem); }
```

Nilai tengah mengikuti lebar layar. Dua nilai lain menentukan batas bawah dan atas. Uji dengan judul terpanjang yang mungkin tampil.

## Uji tiga ukuran layar

Anggap ukuran dasar font 16 piksel. Batas bawahnya 48 piksel dan batas atasnya 160 piksel. Di layar 320 piksel, nilai 11vw hanya 35,2 piksel sehingga browser memilih 48 piksel. Pada lebar 900 piksel hasilnya 99 piksel. Pada 1920 piksel hasilnya berhenti di 160 piksel.

## Saat satu kata terlalu lebar

Ukuran minimum tetap bisa membuat kata panjang keluar dari layar. Coba judul seperti “DokumentasiAntarmuka” di layar 320 piksel. Izinkan pemenggalan kata jika memang diperlukan.

```css
h1 {
  overflow-wrap: anywhere;
  line-height: 1.05;
}
```

Periksa lagi di zoom 200%. Judul boleh bertambah baris selama isi setelahnya tetap terbaca dan halaman tidak perlu digeser ke samping.

Rujukan: [MDN tentang clamp()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/clamp).
