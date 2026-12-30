---
title: Its Still Dangerous
summary: Melakukan buffer overflow lalu bruteforce posisi rbp dan rsp di fungsi its_okay().
category: PWN
date: 2026-12-20
difficulty: Medium
event: Pretest
tags: [Elf, PIE, Buffer Overflow]


---
## TL;DR
-   **Attack idea**: Brutforce Address karena program memliki PIE aktif namun tidak memberikan kita kesempatan untuk melakukan leak.
-   **Vulnerable**: fungsi its_okay() buffer hanya 32 bytes namun program membaca sampai dengan 42 bytes, Stack Buffer Overflow.
-   **Core Payload**: Bruteforce rbp dan rsp pada fungsi its_okay() lalu temukan flag dari banyaknya ‘debug’ yang terjadi.
-   **First of All**: Cari refrensi challange “Pie bypass technique”, karna tumben aja ada pie cuma ngk ada format string (udah kayak sahabat ituh).

## Files included

main (binary ELF 64 bit) file challenge nya. Pie enabled, Nx Enabled, & No Canary.

## Walkthrough

Bagaimana program menangani masukan yang panjangnya berbeda?

<!-- Lengkapi dengan hasil pengamatan dan tangkapan layar dari halaman 4–11. -->

## Flag

`LKS{Pie_Enable_Not_Make_Us_Safe?_c7e57a237158}`

## Sumber

*Write up Pre-Test LKS (Practice Class)*, SMKN 22 Jakarta, 2026, hlm. 4–11.
