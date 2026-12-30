---
title: Mencari entri ganda di daftar peserta
summary: Bersihkan ID peserta dan hitung pendaftaran ganda dengan Counter di Python tanpa menggabungkan dua ID yang berbeda.
category: Data
date: 2026-12-20
difficulty: Easy
event: Mini Lab 01
tags: [Python, Counter, normalisasi]
---
## Dua belas kursi, berapa peserta?

Panitia menerima enam baris pendaftaran. Dalam latihan ini setiap peserta punya satu ID unik. Huruf besar dan spasi di tepi ID boleh diabaikan. Tanda hubung di tengah tetap berarti.

```text
WX-01
wx-02
WX-01
 wx-02
WX03
WX-03
```

Menghitung baris memberi angka enam. Mengubah data mentah menjadi himpunan memberi lima. Keduanya melewatkan fakta bahwa baris kedua dan keempat menunjuk ke peserta yang sama.

## Bersihkan sebelum menghitung

```python
from collections import Counter

raw = ["WX-01", "wx-02", "WX-01", " wx-02", "WX03", "WX-03"]
jumlah = Counter(x.strip().upper() for x in raw if x.strip())
for kode, n in jumlah.items():
    if n > 1:
        print(kode, n)
print("Kursi tersisa:", 12 - len(jumlah))
```

```text
WX-01 2
WX-02 2
Kursi tersisa: 8
```

## Uji batas aturan

`WX03` dan `WX-03` tetap terpisah. Jika semua tanda hubung dibuang, jumlah kursi kosong naik menjadi sembilan dan satu peserta kehilangan tempat.

Simpan daftar mentah agar penggabungan bisa diperiksa lagi. Aturan ini hanya berlaku untuk format ID yang ditentukan di awal latihan.

Rujukan: [Counter di dokumentasi Python](https://docs.python.org/3/library/collections.html#collections.Counter).
