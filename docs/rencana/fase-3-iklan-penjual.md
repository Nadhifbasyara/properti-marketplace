# Fase 3: Iklan Milik Penjual

Baca dulu [README.md](README.md) (Global Constraints) dan [`../rancangan.md`](../rancangan.md) bagian 6 dan 10.

**Hasil fase ini:** penjual bisa memasang iklan dengan foto, melihat status iklannya, mengubah, menghapus, dan menandai terjual. Iklan baru berstatus `MENUNGGU` (persetujuan admin baru ada di Fase 6; untuk mencoba tampilan publik di Fase 4, ubah status lewat `npx prisma studio`).

**Persiapan:** buat akun gratis di cloudinary.com dan isi tiga variabel `CLOUDINARY_*` di `backend/.env`.

---

### Task 3.1: Upload foto ke Cloudinary

**Files:**
- Create: `backend/src/lib/cloudinary.js`, `backend/src/middleware/upload.js`
- Test: `backend/tests/upload.test.js`

**Interfaces:**
- Produces:
  - `uploadImage(buffer: Buffer): Promise<{ url: string, publicId: string }>` dan `deleteImages(publicIds: string[]): Promise<void>` (`src/lib/cloudinary.js`, folder Cloudinary `properti`, `url` = `secure_url`). Tes selalu memakai `vi.mock('../src/lib/cloudinary.js')`.
  - `uploadPhotos` (`src/middleware/upload.js`): multer `memoryStorage`, field `photos`, maksimal 10 file, 5 MB per file, hanya `image/jpeg|png|webp`. Kesalahan multer diubah jadi `HttpError(400, …)` dengan pesan: `"Maksimal 10 foto"`, `"Ukuran foto maksimal 5 MB"`, `"Format foto harus JPG, PNG, atau WEBP"`.

- [ ] **Step 1:** Install `multer cloudinary`.
- [ ] **Step 2: Write the failing tests** dengan rute uji `POST /x` (`uploadPhotos` → kembalikan jumlah file):
  - `11 foto ditolak` → 400 `"Maksimal 10 foto"`.
  - `file PDF ditolak` → 400 `"Format foto harus JPG, PNG, atau WEBP"`.
  - `file 6 MB ditolak` → 400 `"Ukuran foto maksimal 5 MB"`.
  - `2 foto JPG diterima` → 200, body `2`.
- [ ] **Step 3:** `npm test -- upload`. Expected: FAIL.
- [ ] **Step 4:** Implementasikan.
- [ ] **Step 5:** `npm test`. Expected: PASS.
- [ ] **Step 6: Commit**: `git commit -m "feat(listings): upload foto ke cloudinary dengan batasan"`

---

### Task 3.2: Memasang iklan

**Files:**
- Create: `backend/src/modules/listings/listings.schemas.js`, `backend/src/modules/listings/listings.service.js`, `backend/src/modules/listings/listings.routes.js`
- Modify: `backend/src/lib/serializers.js`, `backend/src/app.js` (pasang `/api/listings`), `backend/tests/helpers.js`
- Test: `backend/tests/listings-create.test.js`

**Interfaces:**
- Consumes: `authenticate`, `requireRole`, `uploadPhotos`, `uploadImage`
- Produces:
  - `listingInputSchema` (Zod, field multipart berupa string → pakai `z.coerce`): `title` 10–120, `description` 30–5000, `transactionType`, `rentPeriod` (wajib jika `SEWA`, harus kosong jika `JUAL`), `propertyType`, `price` bilangan bulat 1 s.d. 1.000.000.000.000.000, `province` dan `city` 2–60, `address` 5–200, `landArea` ≥ 1, `buildingArea` ≥ 1 opsional, `bedrooms` dan `bathrooms` 0–50 (wajib kecuali `TANAH`).
  - `toListing(listing, { includeWhatsapp: boolean }): ListingDTO` (`serializers.js`): semua field Listing, `price` sebagai `Number`, `photos` urut `position` (`{ id, url }`), `owner: { id, name, whatsapp? }` (`whatsapp` hanya jika `includeWhatsapp`).
  - `POST /api/listings` (`authenticate`, `requireRole('PENJUAL')`, `uploadPhotos`) → 201 `{ listing }` dengan `status: 'MENUNGGU'`. Tanpa foto → 400 `"Minimal 1 foto"`. Foto diunggah berurutan; `position` sesuai urutan file. Jika simpan ke database gagal setelah foto terunggah, foto dihapus lagi dari Cloudinary.
  - `tests/helpers.js` bertambah: `createListing(owner, overrides?): Promise<Listing>` (langsung via Prisma, default valid, satu foto palsu) dan `loginAs(user): Promise<SuperAgent>` (agent dengan cookie `signToken(user.id)`).

- [ ] **Step 1: Write the failing tests:**
  - `penjual memasang iklan rumah` → 201, `status === 'MENUNGGU'`, `photos.length === 2`, `owner.id` = penjual.
  - `harga Rp 15 miliar tersimpan utuh` → `body.listing.price === 15000000000`, dan `GET` ulang via Prisma `price === 15000000000n`. *(Review Focus #5)*
  - `pembeli tidak bisa memasang iklan` → 403.
  - `tanpa foto ditolak` → 400 `"Minimal 1 foto"`.
  - `sewa tanpa rentPeriod ditolak` → 400, `details.rentPeriod` ada.
  - `tanah boleh tanpa kamar` → 201 dengan `bedrooms === null`.
  - `rumah tanpa kamar tidur ditolak` → 400.
- [ ] **Step 2:** `npm test -- listings-create`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan skema, `createListing(ownerId, input, files)` di service, serializer, dan rute.
- [ ] **Step 4:** `npm test`. Expected: PASS semua.
- [ ] **Step 5: Commit**: `git commit -m "feat(listings): penjual memasang iklan dengan foto"`

---

### Task 3.3: Iklan saya, ubah, hapus, tandai terjual

**Files:**
- Modify: `backend/src/modules/listings/listings.service.js`, `backend/src/modules/listings/listings.routes.js`
- Create: `backend/src/middleware/loadOwnListing.js`
- Test: `backend/tests/listings-owner.test.js`

**Interfaces:**
- Produces:
  - `loadOwnListing`: muat iklan `req.params.id` beserta foto → `req.listing`. Tidak ada → 404 `"Iklan tidak ditemukan"`; bukan pemilik → 403 `"Anda tidak memiliki akses"`. `id` bukan angka → 404.
  - `GET /api/listings/mine` (penjual) → `{ listings: ListingDTO[] }` milik sendiri, semua status, terbaru dulu, `includeWhatsapp: true`.
  - `PATCH /api/listings/:id` (penjual, `loadOwnListing`, `uploadPhotos`): body field iklan (semua opsional, aturan sama dengan `listingInputSchema` setelah digabung dengan data lama) + `keepPhotoIds` (array id foto lama yang dipertahankan, urutan = urutan baru; default semua). Foto baru ditambahkan di belakang. Total foto harus 1–10. Foto lama yang tidak dipertahankan dihapus dari Cloudinary. Status `DISETUJUI` atau `DITOLAK` → kembali `MENUNGGU` dan `rejectionReason = null`. Status `TERJUAL` atau `DISEMBUNYIKAN` → 400 `"Iklan ini tidak bisa diubah"`.
  - `DELETE /api/listings/:id` (penjual, `loadOwnListing`) → 204; semua foto dihapus dari Cloudinary.
  - `POST /api/listings/:id/sold` (penjual, `loadOwnListing`) → 200 `{ listing }` status `TERJUAL`. Hanya dari `DISETUJUI`; selain itu 400 `"Hanya iklan yang tayang yang bisa ditandai terjual"`.

- [ ] **Step 1: Write the failing tests:**
  - `iklan saya hanya berisi milik sendiri`: dua penjual masing-masing satu iklan → masing-masing melihat 1.
  - `penjual lain tidak bisa mengubah` → PATCH 403, dan judul di database tidak berubah. *(Review Focus #1)*
  - `penjual lain tidak bisa menghapus` → DELETE 403, iklan masih ada. *(Review Focus #1)*
  - `mengubah iklan disetujui mengembalikannya ke menunggu`: `createListing(owner, { status: 'DISETUJUI' })`, PATCH judul → `status === 'MENUNGGU'`.
  - `mengubah iklan ditolak menghapus alasan`: status `DITOLAK` + `rejectionReason` → setelah PATCH `rejectionReason === null`, status `MENUNGGU`.
  - `menghapus semua foto lama tanpa foto baru ditolak` → `keepPhotoIds: []` → 400 `"Minimal 1 foto"`.
  - `iklan terjual tidak bisa diubah` → 400.
  - `hapus memanggil deleteImages dengan publicId foto` → mock dipanggil dengan id yang benar.
  - `tandai terjual dari menunggu ditolak` → 400; `dari disetujui` → 200 `TERJUAL`.
  - `id tidak ada` → 404.
- [ ] **Step 2:** `npm test -- listings-owner`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan.
- [ ] **Step 4:** `npm test`. Expected: PASS semua.
- [ ] **Step 5: Commit**: `git commit -m "feat(listings): iklan saya, ubah, hapus, tandai terjual"`

---

### Task 3.4: Halaman pasang, ubah, dan iklan saya

**Files:**
- Create: `frontend/src/components/ListingForm.jsx`, `frontend/src/components/PhotoPicker.jsx`, `frontend/src/components/StatusBadge.jsx`, `frontend/src/pages/CreateListingPage.jsx`, `frontend/src/pages/EditListingPage.jsx`, `frontend/src/pages/MyListingsPage.jsx`, `frontend/src/constants/listing.js`
- Modify: `frontend/src/App.jsx`, `frontend/src/components/AccountMenu.jsx`, `frontend/src/api/client.js`
- Test: `frontend/src/components/ListingForm.test.jsx`, `frontend/src/components/StatusBadge.test.jsx`

**Interfaces:**
- Produces:
  - `apiFetch` menerima `options.formData` (`FormData`, tanpa header Content-Type).
  - `constants/listing.js`: label Indonesia untuk setiap enum, mis. `PROPERTY_TYPE_LABELS = { RUMAH: 'Rumah', APARTEMEN: 'Apartemen', TANAH: 'Tanah', RUKO: 'Ruko' }`, `STATUS_LABELS = { MENUNGGU: 'Menunggu persetujuan', DISETUJUI: 'Tayang', DITOLAK: 'Ditolak', DISEMBUNYIKAN: 'Disembunyikan admin', TERJUAL: 'Terjual' }`, juga `TRANSACTION_LABELS`, `RENT_PERIOD_LABELS`.
  - `<ListingForm initial?: ListingDTO, onSubmit(formData: FormData): Promise<void>>`: semua field iklan; kolom kamar disembunyikan jika tipe `TANAH`; kolom periode sewa muncul hanya jika `SEWA`; error `details` per kolom.
  - `<PhotoPicker>`: pratinjau, hapus, geser urutan (tombol ← →), foto pertama berlabel "Foto utama", menolak di sisi browser lebih dari 10 / lebih dari 5 MB.
  - `<StatusBadge status>`: warna per status, teks dari `STATUS_LABELS`.
  - Rute (dalam `<ProtectedRoute roles={['PENJUAL']}>`): `/pasang`, `/iklan-saya`, `/iklan/:id/ubah`. Menu akun penjual bertambah "Pasang iklan" dan "Iklan saya".
  - `MyListingsPage`: kartu per iklan dengan foto utama, judul, harga, `StatusBadge`, alasan penolakan jika `DITOLAK`, tombol Ubah / Hapus (dengan konfirmasi) / Tandai terjual (hanya jika `DISETUJUI`). Kosong → "Belum ada iklan. Pasang iklan pertamamu!".
  - Setelah memasang → ke `/iklan-saya` dengan pesan "Iklan terkirim dan menunggu persetujuan admin".

- [ ] **Step 1: Write the failing tests:**
  - `ListingForm menyembunyikan kolom kamar untuk tanah`: pilih tipe Tanah → label "Kamar tidur" hilang.
  - `ListingForm menampilkan periode sewa hanya untuk sewa`.
  - `StatusBadge menampilkan label Indonesia`: `status="MENUNGGU"` → teks "Menunggu persetujuan".
- [ ] **Step 2:** `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5: Coba manual:** masuk sebagai penjual → pasang iklan dengan 3 foto → muncul di "Iklan saya" berstatus "Menunggu persetujuan" → ubah judul → hapus. Masuk sebagai pembeli → buka `/pasang` → pesan tidak punya akses.
- [ ] **Step 6: Commit**: `git commit -m "feat(frontend): halaman pasang, ubah, dan iklan saya"`
