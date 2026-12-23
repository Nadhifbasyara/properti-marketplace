# Fase 5: Favorit

Baca dulu [README.md](README.md) (Global Constraints) dan [`../rancangan.md`](../rancangan.md) bagian 4–6 (bagian Favorit).

**Hasil fase ini:** pembeli dan penjual bisa menyimpan iklan dengan tombol ♡ dan melihatnya di halaman "Favorit saya".

---

### Task 5.1: API favorit

**Files:**
- Create: `backend/src/modules/favorites/favorites.routes.js`
- Modify: `backend/src/app.js` (pasang `/api/favorites`), `backend/src/modules/listings/listings.routes.js`, `backend/src/modules/listings/listings.service.js`, `backend/src/lib/serializers.js`
- Test: `backend/tests/favorites.test.js`

**Interfaces:**
- Consumes: `authenticate`, `requireRole`, `optionalAuth`, `toListing`
- Produces:
  - Semua rute favorit memakai `authenticate` + `requireRole('PEMBELI', 'PENJUAL')`.
  - `POST /api/favorites/:listingId` → 201 `{ favorited: true }`; sudah ada → 200 `{ favorited: true }` (tidak error). Iklan tidak publik atau tidak ada → 404 `"Iklan tidak ditemukan"`.
  - `DELETE /api/favorites/:listingId` → 204, juga jika memang belum difavoritkan.
  - `GET /api/favorites` → `{ listings: ListingDTO[] }` urut waktu disimpan terbaru, **semua status** (iklan yang sudah terjual/disembunyikan tetap ada dengan `status`-nya); `owner.whatsapp` hanya untuk iklan yang masih publik.
  - `toListing` bertambah opsi `isFavorite?: boolean` → field `isFavorite` di DTO.
  - `GET /api/listings` dan `GET /api/listings/:id` kini memakai `optionalAuth` dan mengisi `isFavorite` untuk user login (satu query `favorite.findMany` per request, bukan per iklan); tamu → `false`.

- [ ] **Step 1: Write the failing tests:**
  - `pembeli menyimpan dan melihat favorit` → POST 201, `GET /api/favorites` berisi 1 iklan.
  - `menyimpan dua kali tidak error` → POST kedua 200, tetap 1 baris di database.
  - `menghapus favorit yang tidak ada` → 204.
  - `tidak bisa memfavoritkan iklan menunggu` → 404.
  - `iklan yang kemudian terjual tetap ada di favorit`: simpan, ubah status ke `TERJUAL` via Prisma → `GET /api/favorites` tetap 1 dengan `status: 'TERJUAL'` dan tanpa `owner.whatsapp`.
  - `pencarian menandai isFavorite`: 2 iklan, simpan 1 → `GET /api/listings` sebagai pembeli → tepat satu `isFavorite: true`; sebagai tamu → semua `false`.
  - `admin tidak punya favorit` → 403; `tamu` → 401.
- [ ] **Step 2:** `npm test -- favorites`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan.
- [ ] **Step 4:** `npm test`. Expected: PASS semua (termasuk tes pencarian/detail lama).
- [ ] **Step 5: Commit**: `git commit -m "feat(favorites): simpan, hapus, dan daftar favorit"`

---

### Task 5.2: Tombol ♡ dan halaman favorit

**Files:**
- Create: `frontend/src/components/FavoriteButton.jsx`, `frontend/src/pages/FavoritesPage.jsx`
- Modify: `frontend/src/components/ListingCard.jsx`, `frontend/src/pages/ListingDetailPage.jsx`, `frontend/src/components/AccountMenu.jsx`, `frontend/src/App.jsx`
- Test: `frontend/src/components/FavoriteButton.test.jsx`

**Interfaces:**
- Produces:
  - `<FavoriteButton listingId: number, initial: boolean, onChange?(favorited: boolean)>`: ikon ♡ kosong/terisi; klik langsung mengubah tampilan (*optimistic*), lalu memanggil API; jika gagal kembalikan dan tampilkan pesan singkat. Tamu → navigasi ke `/masuk?next=<path sekarang>`. Admin → tombol tidak dirender. Klik di dalam `ListingCard` tidak ikut membuka detail (`preventDefault` + `stopPropagation`).
  - `FavoritesPage` (`/favorit`, `ProtectedRoute roles={['PEMBELI','PENJUAL']}`): grid `ListingCard`; iklan yang tidak `DISETUJUI` tampil redup dengan label "Sudah tidak tayang". Menghapus ♡ di halaman ini langsung menghilangkan kartunya. Kosong → "Belum ada favorit. Tekan ♡ pada properti yang kamu suka."
  - Menu akun bertambah "Favorit saya" (pembeli dan penjual).

- [ ] **Step 1: Write the failing tests:**
  - `tamu diarahkan ke halaman masuk`: user `null`, klik → lokasi `/masuk?next=...`.
  - `klik mengubah tampilan sebelum API selesai`: user pembeli, `initial={false}`, `apiFetch` berupa promise yang belum selesai → setelah klik, tombol `aria-pressed="true"`.
  - `gagal mengembalikan tampilan`: `apiFetch` reject → `aria-pressed="false"` dan pesan error tampil.
- [ ] **Step 2:** `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5: Coba manual:** sebagai pembeli, ♡ dua iklan di halaman cari → buka "Favorit saya" → keduanya ada → hapus satu. Sebagai tamu, klik ♡ → diarahkan ke halaman masuk, lalu kembali ke halaman semula setelah masuk.
- [ ] **Step 6: Commit**: `git commit -m "feat(frontend): tombol favorit dan halaman favorit saya"`
