---
title: Did They Know ?
date: 2026-12-20
category: PWN
summary: >-
  Menelusuri bagaimana fungsi main() menentukan pesan yang ditampilkan kepada
  pemain.
difficulty: Medium
event: Pretest
tags:
  - C
  - Dynamic Analysis
  - Memory
---
![image.png](/uploads/image-12.png)

## TL;DR

Menelusuri bagaimana fungsi main() menentukan pesan yang ditampilkan kepada pemain.

## Files included

- `main` merupakan berkas ELF 64-bit dengan PIE dan NX aktif, tanpa stack canary.
- `Main.c` berisi kode sumber program.

## Walkthrough

Kapan program menampilkan masing-masing pesan hasil?

![image.png](/uploads/image.png)

Sehingga akan berdampak pada.

## Flag

`LKS{Y0u_r3ally_kn3w_1t_h4haha_51c51700897e}`

## Sumber

*Write up Pre-Test LKS (Practice Class)*, SMKN 22 Jakarta, 2026, hlm. 12–21.