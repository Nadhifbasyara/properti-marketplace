# Fase 6: Panel Admin

Baca dulu [README.md](README.md) (Global Constraints) dan [`../rancangan.md`](../rancangan.md) bagian 4–6.

**Hasil fase ini:** admin bisa masuk, melihat ringkasan, menyetujui/menolak/menyembunyikan/menghapus iklan, dan memblokir pengguna. Sejak fase ini, iklan bisa tayang tanpa Prisma Studio.

---

### Task 6.1: Akun admin dan data contoh (seed)

**Files:**
- Create: `backend/prisma/seed.js`
- Modify: `backend/package.json`, `backend/.env.example`

**Interfaces:**
- Produces:
  - `npm run db:seed` (`prisma db seed`): membuat atau memperbarui admin dari `ADMIN_EMAIL` dan `ADMIN_PASSWORD` di `.env` (`upsert` berdasarkan email, peran `ADMIN`), lalu **hanya jika tabel Listing kosong** membuat 2 penjual contoh dan 12 iklan contoh berstatus `DISETUJUI` di beberapa kota, dengan foto dari URL gambar publik (tidak diunggah ke Cloudinary; `publicId` diawali `seed/` dan dilewati oleh `deleteImages`).
  - `.env.example` bertambah `ADMIN_EMAIL=admin@propertiku.test`, `ADMIN_PASSWORD=ganti-password-ini`.

- [ ] **Step 1:** Tulis `seed.js` dan daftarkan di `package.json` (`"prisma": { "seed": "node prisma/seed.js" }`). Ubah `deleteImages` agar melewati `publicId` berawalan `seed/`.
- [ ] **Step 2:** `npm run db:seed` dua kali. Expected: tanpa error; tetap 1 admin dan 12 iklan (tidak dobel).
- [ ] **Step 3:** `npm test`. Expected: PASS (tes lama tidak terpengaruh).
- [ ] **Step 4: Commit**: `git commit -m "feat(admin): seed akun admin dan data contoh"`

---

### Task 6.2: API moderasi iklan dan ringkasan

**Files:**
- Create: `backend/src/modules/admin/admin.routes.js`, `backend/src/modules/admin/admin.service.js`, `backend/src/modules/admin/admin.schemas.js`
- Modify: `backend/src/app.js` (pasang `/api/admin` dengan `authenticate` + `requireRole('ADMIN')` di level router)
- Test: `backend/tests/admin-listings.test.js`

**Interfaces:**
- Consumes: `toListing`, `deleteImages`
- Produces:
  - `GET /api/admin/stats` → `{ users: number, activeListings: number, pendingListings: number, newListingsThisWeek: number }` (`users` tanpa admin; `activeListings` = `DISETUJUI`; minggu = 7 hari terakhir).
  - `GET /api/admin/listings?status=&q=&page=` → `{ listings, page, totalPages, total }`, 20 per halaman, semua status jika `status` kosong, **`MENUNGGU` paling lama di urutan pertama** jika `status=MENUNGGU` (antrean adil), selain itu terbaru dulu; `includeWhatsapp: true`.
  - `POST /api/admin/listings/:id/approve` → `{ listing }` status `DISETUJUI`, `rejectionReason = null`. Hanya dari `MENUNGGU` atau `DISEMBUNYIKAN` (menampilkan kembali); selain itu 400 `"Status iklan tidak bisa diubah ke tayang"`.
  - `POST /api/admin/listings/:id/reject` body `{ reason }` (5–300 karakter, wajib) → status `DITOLAK`. Hanya dari `MENUNGGU`; selain itu 400.
  - `POST /api/admin/listings/:id/hide` → status `DISEMBUNYIKAN`. Hanya dari `DISETUJUI`; selain itu 400.
  - `DELETE /api/admin/listings/:id` → 204, foto ikut dihapus.
  - Iklan tidak ada → 404 `"Iklan tidak ditemukan"`.

- [ ] **Step 1: Write the failing tests:**
  - `bukan admin ditolak`: penjual dan pembeli → `GET /api/admin/stats` 403; tamu → 401.
  - `stats menghitung dengan benar`: 2 pembeli, 1 penjual, 1 admin, iklan 2 `DISETUJUI` + 1 `MENUNGGU` → `{ users: 3, activeListings: 2, pendingListings: 1, newListingsThisWeek: 3 }`.
  - `setujui iklan menunggu` → `DISETUJUI`, lalu muncul di `GET /api/listings`.
  - `tolak tanpa alasan ditolak` → 400; `dengan alasan` → `DITOLAK`, `rejectionReason` tersimpan, dan penjual melihatnya di `GET /api/listings/mine`.
  - `sembunyikan iklan tayang` → hilang dari pencarian; `setujui lagi` → tayang kembali.
  - `menolak iklan yang sudah tayang` → 400.
  - `antrean menunggu urut terlama` → 3 iklan `MENUNGGU` dengan `createdAt` berbeda → urutan naik.
- [ ] **Step 2:** `npm test -- admin-listings`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan.
- [ ] **Step 4:** `npm test`. Expected: PASS semua.
- [ ] **Step 5: Commit**: `git commit -m "feat(admin): ringkasan dan moderasi iklan"`

---

### Task 6.3: API kelola pengguna

**Files:**
- Modify: `backend/src/modules/admin/admin.routes.js`, `backend/src/modules/admin/admin.service.js`
- Test: `backend/tests/admin-users.test.js`

**Interfaces:**
- Produces:
  - `GET /api/admin/users?q=&role=&page=` → `{ users: AdminUserDTO[], page, totalPages, total }`, 20 per halaman; `q` mencocokkan nama atau email. `AdminUserDTO` = `toPublicUser` + `isBlocked`, `createdAt`, `listingCount`.
  - `POST /api/admin/users/:id/block` → `{ user }` `isBlocked: true`. `POST /api/admin/users/:id/unblock` → `isBlocked: false`. Target admin (termasuk diri sendiri) → 400 `"Admin tidak bisa diblokir"`. Tidak ada → 404 `"Pengguna tidak ditemukan"`.

- [ ] **Step 1: Write the failing tests:**
  - `blokir penjual menyembunyikan iklannya dan memutus sesinya`: penjual dengan iklan `DISETUJUI` dan agent yang sudah login → admin blokir → `GET /api/listings` tidak memuat iklan itu, dan agent penjual mendapat 403 saat `GET /api/listings/mine`. *(Review Focus #3)*
  - `buka blokir mengembalikan iklan` → iklan tayang lagi (status iklan tidak pernah diubah oleh blokir).
  - `admin tidak bisa diblokir` → 400.
  - `pencarian pengguna` → `?q=budi` menemukan berdasarkan nama atau email; `listingCount` benar.
- [ ] **Step 2:** `npm test -- admin-users`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan.
- [ ] **Step 4:** `npm test`. Expected: PASS semua.
- [ ] **Step 5: Commit**: `git commit -m "feat(admin): kelola dan blokir pengguna"`

---

### Task 6.4: Halaman admin

**Files:**
- Create: `frontend/src/components/AdminLayout.jsx`, `frontend/src/components/RejectDialog.jsx`, `frontend/src/pages/admin/AdminDashboardPage.jsx`, `frontend/src/pages/admin/AdminListingsPage.jsx`, `frontend/src/pages/admin/AdminUsersPage.jsx`
- Modify: `frontend/src/App.jsx`, `frontend/src/components/AccountMenu.jsx`
- Test: `frontend/src/components/RejectDialog.test.jsx`, `frontend/src/pages/admin/AdminListingsPage.test.jsx`

**Interfaces:**
- Produces:
  - Rute di bawah `<ProtectedRoute roles={['ADMIN']}>` + `<AdminLayout>` (sidebar: Ringkasan, Iklan, Pengguna): `/admin`, `/admin/iklan`, `/admin/pengguna`. Menu akun admin: "Panel admin" (tanpa Favorit/Pasang iklan).
  - `AdminDashboardPage`: 4 kartu angka dari `/admin/stats`; kartu "Menunggu persetujuan" menjadi tautan ke `/admin/iklan?status=MENUNGGU`.
  - `AdminListingsPage`: tab status (Menunggu · Tayang · Ditolak · Disembunyikan · Terjual · Semua), default Menunggu; filter disimpan di URL. Baris: foto, judul (tautan ke `/properti/:id` di tab baru), penjual, harga, tanggal, tombol sesuai status: Menunggu → Setujui / Tolak; Tayang → Sembunyikan; Disembunyikan → Tayangkan lagi; semua → Hapus (dengan konfirmasi). Setelah aksi, baris hilang dari tab saat ini.
  - `<RejectDialog open, onConfirm(reason), onCancel>`: textarea alasan; tombol "Tolak iklan" nonaktif sampai alasan ≥ 5 karakter.
  - `AdminUsersPage`: tabel nama, email, peran, jumlah iklan, status; tombol Blokir/Buka blokir (tidak ada untuk admin); kolom cari.

- [ ] **Step 1: Write the failing tests:**
  - `RejectDialog menonaktifkan tombol untuk alasan pendek`: ketik "abc" → tombol `disabled`; ketik "Foto buram" → aktif; klik → `onConfirm('Foto buram')`.
  - `AdminListingsPage menampilkan tombol sesuai status`: mock satu iklan `MENUNGGU` → ada "Setujui" dan "Tolak", tidak ada "Sembunyikan".
- [ ] **Step 2:** `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5: Coba manual (alur lengkap):** penjual memasang iklan → admin masuk, buka Ringkasan (menunggu = 1) → tolak dengan alasan → penjual melihat alasan di "Iklan saya", mengubah iklan → admin menyetujui → iklan tampil di pencarian → admin memblokir penjual → iklan hilang dan penjual tidak bisa memakai akunnya.
- [ ] **Step 6: Commit**: `git commit -m "feat(frontend): panel admin"`
