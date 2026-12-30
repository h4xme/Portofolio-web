---
title: Its Still Dangerous
date: 2026-12-20
category: PWN
summary: >-
  Melakukan buffer overflow lalu bruteforce posisi rbp dan rsp di fungsi
  its_okay().
difficulty: Medium
event: Pretest
tags:
  - Elf
  - PIE
  - Buffer Overflow
---
## TL;DR

- **Attack idea**: Brutforce Address karena program memliki PIE aktif namun tidak memberikan kita kesempatan untuk melakukan leak.
- **Vulnerable**: fungsi its\_okay() buffer hanya 32 bytes namun program membaca sampai dengan 42 bytes, Stack Buffer Overflow.
- **Core Payload**: Bruteforce rbp dan rsp pada fungsi its\_okay() lalu temukan flag dari banyaknya ‘debug’ yang terjadi.
- **First of All**: Cari refrensi challange “Pie bypass technique”, karna tumben aja ada pie cuma ngk ada format string (udah kayak sahabat ituh).

## Files included

main (binary ELF 64 bit) file challenge nya. 

![image.png](/uploads/image-1.png)

Pie enabled: Randomisasi address dalam program.

Nx enabled: Tidak memungkinkan penulisan shell code

## Walkthrough

> 1\) Recon

Ketika di decompile terdapat :

fungsi utama program berjalan

![image.png](/uploads/image-2.png)

![image.png](/uploads/image-3.png)

Dari function yang ada dalam program, yang benar benar usefull ituh adalah:

![image.png](/uploads/image-4.png)

yeah, win function. You know right, when the program got the win inside? Its must be a Ret2win Technique that we use.

Selain its\_okay() dan win(), yang lain tidak memberikan kita bantuan significant untuk exploit kita.

Dalam hal ini, sedikit resource usefull untuk solve chall ini :

|  |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [https://blog.1nf1n1ty.team/hacktricks/binary-exploitation/common-binary-protections-and-bypasses/pie/bypassing-canary-and-pie](https://blog.1nf1n1ty.team/hacktricks/binary-exploitation/common-binary-protections-and-bypasses/pie/bypassing-canary-and-pie) |

Namun ada sedikit penyesuaian pada payload, karena kita akan melakukan brute force kedepannya.

> 2\) Exploitation Step

*2.1 Finding offset*

Seperti *yang diketahui, bahwa pada its\_okay(). Program memiliki buffer sebesar 32 bytes*

```
 char buf[32]; // [rsp+0h] [rbp-20h] BYREF
```

Namun,

```
return read(0, buf, 42uLL);
```

program membaca input hingga 42 bytes. 10 bytes nya kemana bang? kosong. Sehingga dari hasil kosong ini, memungkinkan kita untuk mengisi padding sebesar 32 bytes + 8 bytes guna mengisi nilai buffer dan saved RBP didalam program. Setelah berhasil mengisi padding / offset itu, kita dapat melakukan control flow lalu lompat ke function win demi mendapatkan flag.

![image.png](/uploads/image-6.png)

`Ini mungkin bakal bisa jadi gambaran lah ya.`

*2.2 Finding to win*

finding to win dalam hal ini bukan cuma untuk semena mena dapat flag ya. Karena terdapat protection

`PIE:        PIE enabled` 

kita bisa lokit di dalam win() 

![image.png](/uploads/image-7.png)

Setiap kali program berjalan, push rbp  akan merubah value pada rsp. Maka dari itu kita bisa manfaatkan mid entry function yakni lea, fungsi yang mempersiapkan pemanggilan system().

![image.png](/uploads/image-8.png)

Jadi fokus kita akan nembak ke arah win +4, agar alamat kita tidak berubah karen push rbp

>  3\) Payload Crafting

3.1 Final Solver:

![image.png](/uploads/image-9.png)

Dari sini sebenernya kita harus masih \\n / enter buat cari flagnya. but here you go!

![image.png](/uploads/image-10.png)

## Flag

### `LKS{Pie_Enable_Not_Make_Us_Safe?_c7e57a237158}`

**Pustaka:**

```
https://blog.1nf1n1ty.team/hacktricks/binary-exploitation/common-binary-protections-and-bypasses/pie/bypassing-canary-and-pie
```