---
title: Did They Know ?
date: 2026-12-05
category: PWN
summary: >-
  Menelusuri bagaimana fungsi main() menentukan pesan yang ditampilkan kepada
  pemain.
difficulty: Medium
event: Pretest
tags:
  - C
  - Dynamic Analysis
  - ELF
---
![image.png](/uploads/image-12.png)

## TL;DR

- Attack idea: Menerapkan logic bypass yang tepat sesuai challange.
- Vulnerable: Stack Buffer Overflow, command injection
- Core Payload: memanfaatkan variable template untuk masuk ke judgement()
- First of All: Pakai variable template yang tepat untuk melewati same

## Files included

- `main` merupakan berkas ELF 64-bit dengan PIE dan NX aktif, tanpa stack canary.
- `Main.c` berisi kode sumber program.
- `Gift.txt` (it sounds like, “There’s Nothing We Can Do….”)
  ![image.png](/uploads/image-14.png)

## Walkthrough

### 1) recon

Karena terdapat `main.c`, jadi lebih enak karena baca source codenya langsung

![image.png](/uploads/image.png)

Sehingga akan berdampak pada.

## Flag

`LKS{Y0u_r3ally_kn3w_1t_h4haha_51c51700897e}`

## Sumber

*Write up Pre-Test LKS (Practice Class)*, SMKN 22 Jakarta, 2026, hlm. 12–21.