---
title: Kenapa rata-rata sensor melonjak?
summary: Bandingkan rata-rata dan median dengan Python untuk melihat bagaimana satu bacaan sensor memengaruhi ringkasan suhu.
category: Data
date: 2026-12-26
difficulty: Easy
event: Mini Lab 02
tags: [Python, sensor, median]
---
## Satu angka yang mengubah grafik

Dalam simulasi ini, sensor ruangan mengirim suhu setiap menit. Dashboard menampilkan rata-rata **54,6 °C**. Sebelum menyimpulkan ruangan terlalu panas, lihat tujuh sampel mentahnya.

```text
09:00   21
09:01   21
09:02   22
09:03  255
09:04   21
09:05   22
09:06   20
```

## Hitung dengan dua cara

Jumlah seluruh bacaan adalah 382. Membagi angka itu dengan tujuh menghasilkan 54,57. Jadi perhitungan di dashboard sudah benar. Masalahnya muncul ketika satu bacaan yang jauh lebih tinggi mendominasi ringkasan.

```python
from statistics import mean, median

suhu = [21, 21, 22, 255, 21, 22, 20]
print(round(mean(suhu), 1))
print(median(suhu))
print(sorted(suhu))
```

Hasilnya:

```text
54.6
21
[20, 21, 21, 21, 22, 22, 255]
```

Median mengambil nilai keempat dari daftar terurut. Coba ganti 255 dengan 25. Rata-rata turun menjadi 21,7 sedangkan median tetap 21.

## Keputusan untuk dashboard

Aku tampilkan median sebagai suhu tipikal dan pertahankan titik 09:03 di grafik. Angka 255 mungkin berasal dari alat, format data, atau kondisi sesungguhnya. Sampel ini saja belum cukup untuk memilih salah satu penjelasan.

Untuk menguji keputusan ini, coba tambahkan empat bacaan 255 berturut-turut. Saat mayoritas data berubah, median pun ikut berubah. Itulah alasan grafik mentah tetap perlu dilihat.

Rujukan: [Modul statistics Python](https://docs.python.org/3/library/statistics.html).
