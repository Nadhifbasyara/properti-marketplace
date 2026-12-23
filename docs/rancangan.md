# Rancangan: Marketplace Jual Beli Properti

Tanggal: 2026-12-23

## 1. Tujuan dan alasan

Proyek liburan untuk memperkuat CV sebagai **calon fullstack developer**. Website ini harus
membuktikan kemampuan di bagian depan (React) dan belakang (API, database, login, hak akses),
dan bisa dijalankan siapa pun dengan satu perintah Docker.

Sekaligus menjadi sarana belajar React. Pemilik proyek sudah menguasai HTML/CSS/JavaScript.

**Ukuran sukses:**
- Versi pertama online dengan link publik dan bisa dicoba orang lain.
- Repo GitHub rapi, README jelas (masalah, screenshot, teknologi, cara menjalankan).
- `docker compose up` menjalankan seluruh aplikasi di komputer mana pun.

## 2. Sasaran, bukan sasaran, dan yang harus dihindari

**Sasaran (versi pertama):**
- Marketplace terbuka: siapa pun bisa mendaftar sebagai **pembeli** atau **penjual**;
  penjual memasang iklan properti (jual/sewa).
- Pencarian dengan filter.
- Pembeli bisa menyimpan iklan favorit.
- Iklan baru wajib disetujui admin sebelum tampil.
- Panel admin: ringkasan, kelola iklan, kelola pengguna.
- Pembeli menghubungi penjual lewat WhatsApp.

**Bukan sasaran versi pertama** (jadi kandidat versi berikutnya):
chat di dalam website, peta, pembayaran, notifikasi email, aplikasi mobile.

**Yang harus dihindari (gagal walaupun "jalan"):**
- Hak akses hanya dijaga di tampilan (tombol disembunyikan) tanpa pengecekan di server.
- Proyek terlalu besar sehingga tidak ada yang online sampai liburan habis.
- Kode hasil salin tutorial yang tidak bisa dijelaskan saat wawancara.

## 3. Pendekatan yang dipertimbangkan

| Pendekatan | Kelebihan | Kekurangan |
|---|---|---|
| **A. React (Vite) + Express + PostgreSQL, dengan Docker** ✅ dipilih | Batas depan-belakang jelas; semua kode backend ditulis sendiri; satu bahasa (JS); cocok dibagi jadi container | Dua bagian yang perlu di-deploy |
| B. Next.js + PostgreSQL | Satu proyek, deploy mudah ke Vercel | Aturan server/browser Next.js membingungkan bagi pemula React; batas fullstack kurang terlihat |
| C. React + Supabase | Paling cepat jadi | Hampir tidak ada backend buatan sendiri, jadi lemah untuk CV fullstack |

**Dipilih: A**, karena paling jelas membuktikan kemampuan fullstack dan React bisa dipelajari
tanpa aturan tambahan. Docker paling alami di A karena ada tiga layanan terpisah.

## 4. Pengguna dan peran

| Peran | Bisa melakukan |
|---|---|
| Pengunjung (belum login) | Melihat dan mencari iklan yang sudah disetujui, melihat detail (tanpa nomor WhatsApp penjual) |
| Pembeli | Semua hak pengunjung, ditambah tombol "Hubungi penjual" (WhatsApp) dan menyimpan favorit |
| Penjual | Semua hak pembeli, ditambah memasang, mengubah, menghapus, dan menandai "terjual" iklan miliknya sendiri |
| Admin | Menyetujui/menolak iklan, menyembunyikan/menghapus iklan apa pun, memblokir pengguna, melihat ringkasan |

- Saat mendaftar, pengguna memilih peran **pembeli** atau **penjual**.
- Pembeli bisa *upgrade* menjadi penjual dari halaman profil dengan melengkapi nomor WhatsApp.
  Penjual tidak turun menjadi pembeli.
- Nomor WhatsApp penjual tidak pernah dikirim API ke pengunjung yang belum login.
- Akun admin dibuat lewat skrip *seed* di database, tidak bisa lewat halaman daftar.
- Semua pengecekan peran dan kepemilikan dilakukan **di server** (middleware Express).

## 5. Halaman

```
Publik
  /                 Beranda: kolom cari + iklan terbaru
  /cari             Hasil cari + filter
  /properti/:id     Detail: galeri foto, harga, spesifikasi, deskripsi,
                    tombol WhatsApp (pengunjung melihat "Masuk untuk menghubungi penjual")
  /daftar, /masuk   (form daftar: pilih pembeli / penjual)

Pembeli & penjual
  /favorit          Iklan yang disimpan (tombol ♡ di kartu dan halaman detail)
  /profil           Ubah nama/nomor WhatsApp; tombol "Jadi penjual" untuk pembeli

Penjual
  /pasang           Form pasang iklan + upload foto
  /iklan-saya       Daftar iklan milik sendiri beserta statusnya (+ alasan jika ditolak)
  /iklan/:id/ubah   Ubah iklan

Admin
  /admin            Ringkasan: jumlah pengguna, iklan aktif, iklan menunggu, iklan baru minggu ini
  /admin/iklan      Semua iklan, filter per status; setujui / tolak (wajib alasan) / sembunyikan / hapus
  /admin/pengguna   Daftar pengguna; blokir / buka blokir
```

## 6. Data

**Pengguna:** nama, email (unik), password (di-hash), nomor WhatsApp (wajib untuk penjual,
opsional untuk pembeli), peran (`pembeli`/`penjual`/`admin`), status diblokir, tanggal daftar.

**Favorit:** pasangan pengguna + iklan (unik), tanggal disimpan. Iklan yang tidak lagi
`disetujui` tetap ada di daftar favorit dengan label statusnya, tapi tombol hubungi dinonaktifkan.

**Iklan:**
- judul, deskripsi
- jenis transaksi: `jual` / `sewa` (sewa: harga per bulan atau per tahun)
- tipe: `rumah` / `apartemen` / `tanah` / `ruko`
- harga (Rupiah, bilangan bulat)
- lokasi: provinsi, kota/kabupaten, alamat singkat
- luas tanah, luas bangunan (m², bangunan boleh kosong untuk tanah)
- kamar tidur, kamar mandi (boleh kosong untuk tanah)
- foto: 1–10 foto, salah satu jadi foto utama
- status: `menunggu` / `disetujui` / `ditolak` / `disembunyikan` / `terjual`
- alasan penolakan, pemilik, tanggal dibuat/diubah

**Alur status:**
```
dibuat ──► menunggu ──► disetujui ──► terjual (oleh pemilik)
              │              │
              ▼              └──► disembunyikan (oleh admin)
           ditolak ──(diubah pemilik)──► menunggu
```

## 7. Pencarian

Filter: jenis transaksi, tipe, kota/provinsi, rentang harga, minimal kamar tidur, dan kata kunci
pada judul. Urutan: terbaru, harga termurah, harga termahal. Hasil per halaman: 12 (dengan paginasi).
Hanya iklan berstatus `disetujui` yang tampil.

## 8. Teknologi

| Bagian | Pilihan |
|---|---|
| Frontend | React + Vite, React Router, Tailwind CSS |
| Backend | Node.js + Express, REST API (JSON) |
| Database | PostgreSQL, dengan Prisma (skema + migrasi) |
| Login | Password di-hash dengan bcrypt; token JWT disimpan di cookie `httpOnly` |
| Foto | Cloudinary (akun gratis); upload lewat backend |
| Validasi | Zod (di backend; pesan error berbahasa Indonesia) |
| Tes | Vitest + Supertest untuk API; tes ringan untuk komponen React |
| Docker | `docker-compose.yml` berisi `frontend`, `backend`, `db` |
| Deploy | Frontend: Vercel · Backend: Render (pakai Dockerfile) · Database: Neon |

Bahasa tampilan: Indonesia. Mata uang: Rupiah (format `Rp 1.250.000.000`).

## 9. Struktur folder

```
properti-marketplace/
  docker-compose.yml
  README.md
  frontend/        (React + Vite, Dockerfile)
  backend/         (Express + Prisma, Dockerfile)
  docs/
    rancangan.md   (dokumen ini)
    rencana/       (rencana kerja per fase)
```

## 10. Keputusan kecil yang diambil Claude (boleh diubah)

- Jika pemilik mengubah iklan yang sudah **disetujui**, iklan kembali berstatus `menunggu`
  agar admin memeriksa ulang (mencegah iklan "disulap" jadi spam setelah disetujui).
- Iklan milik pengguna yang diblokir otomatis tidak tampil di pencarian.
- Iklan `terjual` tidak tampil di pencarian, tetapi tetap terlihat di "Iklan saya".
- Penghapusan iklan oleh pemilik adalah penghapusan permanen (termasuk fotonya di Cloudinary).
- Docker diperkenalkan bertahap: database dulu, lalu backend dan frontend.

## 11. Diserahkan ke pembuat

Detail tampilan (warna, tata letak), nama endpoint API, struktur komponen React, dan isi data
contoh (*seed*). Semuanya diputuskan saat pengerjaan dan dicatat di rencana kerja.
