# Rencana Kerja: Marketplace Jual Beli Properti

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Marketplace properti terbuka (pembeli, penjual, admin dengan moderasi iklan) yang jalan dengan `docker compose up` dan online di Vercel + Render + Neon.

**Architecture:** Dua aplikasi terpisah: `frontend/` (React + Vite) memanggil REST API JSON di `backend/` (Express + Prisma + PostgreSQL) lewat prefix `/api`. Login memakai JWT di cookie `httpOnly`; semua pengecekan peran dan kepemilikan ada di middleware Express. Foto diunggah lewat backend ke Cloudinary.

**Tech Stack:** Node.js 22, Express 5, Prisma 6, PostgreSQL 16, Zod, bcrypt, jsonwebtoken, multer, Cloudinary SDK, Vitest + Supertest; React 19, Vite, React Router 7, Tailwind CSS 4, Vitest + Testing Library; Docker Compose.

**Spec:** [`../rancangan.md`](../rancangan.md). Baca dulu sebelum fase mana pun.

## Urutan fase

Kerjakan berurutan. Setiap fase diakhiri dengan sesuatu yang bisa dicoba.

| Fase | File | Hasil yang bisa dicoba |
|---|---|---|
| 1 | [fase-1-fondasi.md](fase-1-fondasi.md) | Postgres di Docker, backend `/api/health`, frontend kosong dengan router, skema database |
| 2 | [fase-2-autentikasi.md](fase-2-autentikasi.md) | Daftar (pembeli/penjual), masuk, keluar, profil, upgrade ke penjual |
| 3 | [fase-3-iklan-penjual.md](fase-3-iklan-penjual.md) | Penjual memasang, mengubah, menghapus iklan + foto; "Iklan saya" |
| 4 | [fase-4-pencarian-detail.md](fase-4-pencarian-detail.md) | Beranda, pencarian dengan filter, halaman detail, tombol WhatsApp |
| 5 | [fase-5-favorit.md](fase-5-favorit.md) | Tombol ♡ dan halaman "Favorit saya" |
| 6 | [fase-6-admin.md](fase-6-admin.md) | Panel admin: ringkasan, moderasi iklan, blokir pengguna |
| 7 | [fase-7-docker-deploy.md](fase-7-docker-deploy.md) | Semua jalan dengan `docker compose up`, README, online |

## Global Constraints

Berlaku untuk setiap task di setiap fase.

- Bahasa tampilan dan pesan error API: **Indonesia**. Nama variabel, fungsi, file: Inggris.
- Mata uang Rupiah, format tampilan `Rp 1.250.000.000` (pakai `Intl.NumberFormat('id-ID')`).
- Harga disimpan sebagai `BigInt` di Prisma (properti bisa > Rp 2,1 miliar = batas Int32) dan dikirim di JSON sebagai **number**.
- Backend memakai ES Modules (`"type": "module"`).
- Semua endpoint di bawah prefix `/api`.
- Format error API selalu: `{ "error": { "message": string, "details"?: object } }`, dengan status 400 (validasi), 401 (belum login), 403 (dilarang/diblokir), 404 (tidak ada), 409 (bentrok, misal email sudah dipakai).
- Cookie login bernama `token`, `httpOnly`, `sameSite: 'lax'` (production: `'none'` + `secure`), umur 7 hari.
- Enum Prisma (dipakai persis begini di backend dan frontend):
  - `Role`: `PEMBELI`, `PENJUAL`, `ADMIN`
  - `ListingStatus`: `MENUNGGU`, `DISETUJUI`, `DITOLAK`, `DISEMBUNYIKAN`, `TERJUAL`
  - `TransactionType`: `JUAL`, `SEWA`
  - `PropertyType`: `RUMAH`, `APARTEMEN`, `TANAH`, `RUKO`
  - `RentPeriod`: `BULANAN`, `TAHUNAN`
- Hanya iklan `DISETUJUI` milik pengguna yang tidak diblokir yang tampil di publik.
- Nomor WhatsApp penjual **tidak pernah** ada di respons API untuk request tanpa login.
- Pengguna yang diblokir: request apa pun yang butuh login ditolak 403 `"Akun Anda diblokir"`, walaupun cookie-nya masih berlaku.
- Foto: 1–10 per iklan, hanya `image/jpeg`, `image/png`, `image/webp`, maksimal 5 MB per file.
- Paginasi pencarian: 12 per halaman.
- Tes backend memakai database terpisah `properti_test` (lihat Fase 1); Cloudinary selalu di-*mock* dalam tes.

## Review Focus

Input atau kondisi yang tidak dibahas eksplisit di rancangan tapi paling mungkin mengganggu pengguna. Masing-masing punya tes di fase pemiliknya.

1. **Penjual mengubah/menghapus iklan milik penjual lain lewat API langsung**: harus 403, iklan tidak berubah. (Fase 3, Task 3.3)
2. **Pengunjung atau bot membaca detail iklan lewat API**: JSON tidak berisi nomor WhatsApp. (Fase 4, Task 4.2)
3. **Pengguna diblokir saat cookie-nya masih aktif**: aksi apa pun ditolak 403 dan iklannya langsung hilang dari pencarian. (Fase 2, Task 2.2; Fase 6, Task 6.3)
4. **Parameter pencarian ngawur** (`minPrice=abc`, `page=-1`, `propertyType=KASTIL`): jawabannya 400 dengan pesan, bukan 500. (Fase 4, Task 4.1)
5. **Harga properti di atas Rp 2,1 miliar** (misal Rp 15.000.000.000): tersimpan dan tampil utuh, tidak meluap. (Fase 3, Task 3.2)
