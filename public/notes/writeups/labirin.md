---
title: Jalan keluar labirin dalam 17 langkah
summary: Ikuti simulasi BFS langkah demi langkah dan gunakan antrean di Python untuk menemukan jalur terpendek dalam labirin.
category: Algoritma
date: 2026-12-28
difficulty: Medium
event: Mini Lab 03
tags: [Python, BFS, visualisasi]
demo: maze
---
## Tantangan

Dari titik **S**, cari rute terpendek menuju **E**. Setiap langkah boleh bergerak satu kotak ke kanan, bawah, kiri, atau atas. Kotak bertanda `#` adalah dinding.

```text
S..#....
.#.#.##.
.#...#..
.#####.#
...#...E
```

Jalur ke bawah terlihat menjanjikan. Dalam empat langkah kita sudah berada di baris tujuan. Tapi setelah dua langkah ke kanan, ada dinding dan satu-satunya jalan adalah kembali.

## Coba semua arah per lapisan

Aku memakai *breadth-first search* (BFS). Kotak awal masuk antrean dulu. Setiap kali mengambil satu kotak, masukkan tetangganya yang belum pernah ditemukan ke belakang antrean.

Dengan begitu, semua kotak yang berjarak satu langkah diproses sebelum kotak yang berjarak dua langkah. Karena biaya setiap gerakan sama, jalur pertama yang mencapai tujuan pasti merupakan salah satu jalur terpendek.

## Simpan arah datang

Aku ingin tahu rutenya juga. Setiap kali menemukan kotak baru, aku mencatat koordinat kotak sebelumnya di kamus `asal`. Kamus ini sekaligus mencegah satu kotak masuk antrean dua kali.

```python
from collections import deque

peta = ["S..#....", ".#.#.##.", ".#...#..", ".#####.#", "...#...E"]
awal = (0, 0)
antrean = deque([awal])
asal = {awal: None}

while antrean:
    y, x = antrean.popleft()
    if peta[y][x] == "E":
        jalur = []
        titik = (y, x)
        while titik is not None:
            jalur.append(titik)
            titik = asal[titik]
        print(len(jalur) - 1, jalur[::-1])
        break
    for dy, dx in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
        r, c = y + dy, x + dx
        if not (0 <= r < len(peta) and 0 <= c < len(peta[0])):
            continue
        if peta[r][c] != "#" and (r, c) not in asal:
            asal[r, c] = (y, x)
            antrean.append((r, c))
else:
    print("Tidak ada jalan")
```

## Periksa hasilnya

Ada 18 kotak pada jalur akhir. Kotak awal tidak memerlukan gerakan, jadi jumlah langkahnya **17**.

```text
→ → ↓ ↓ → → ↑ ↑ → → → ↓ ↓ ← ↓ ↓ →
```

Coba ganti baris terakhir dengan `...#..#E`. Bagian atas dan kiri E sekarang tertutup. Antrean akan habis dan program mencetak “Tidak ada jalan”.

Referensi untuk operasi antrean: [collections.deque di dokumentasi Python](https://docs.python.org/3/library/collections.html#collections.deque).
