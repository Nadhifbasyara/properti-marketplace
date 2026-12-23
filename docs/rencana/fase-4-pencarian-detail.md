# Fase 4: Pencarian dan Halaman Detail

Baca dulu [README.md](README.md) (Global Constraints) dan [`../rancangan.md`](../rancangan.md) bagian 5 dan 7.

**Hasil fase ini:** pengunjung bisa melihat beranda, mencari dengan filter, dan membuka detail iklan. Pembeli/penjual yang login melihat tombol WhatsApp; pengunjung melihat ajakan masuk.

---

### Task 4.1: API pencarian publik

**Files:**
- Modify: `backend/src/modules/listings/listings.schemas.js`, `backend/src/modules/listings/listings.service.js`, `backend/src/modules/listings/listings.routes.js`
- Test: `backend/tests/listings-search.test.js`

**Interfaces:**
- Consumes: `toListing`, `createListing` helper
- Produces:
  - `searchQuerySchema` (Zod, semua opsional): `q` (≤ 100), `transactionType`, `propertyType`, `province`, `city`, `minPrice`, `maxPrice` (bilangan bulat ≥ 0), `minBedrooms` (0–50), `sort`: `'newest' | 'price_asc' | 'price_desc'` (default `newest`), `page` (bulat ≥ 1, default 1). `minPrice > maxPrice` → 400 `"Harga minimum tidak boleh melebihi harga maksimum"`.
  - `GET /api/listings` → `{ listings: ListingDTO[], page, totalPages, total }`, 12 per halaman, `includeWhatsapp: false`. Hanya `status: 'DISETUJUI'` dan `owner.isBlocked: false`. `q` mencocokkan judul, `province`/`city` mencocokkan sebagian; ketiganya tidak peka huruf besar/kecil. `page` melewati halaman terakhir → `listings: []` (bukan error).
  - Rute `GET /api/listings/mine` (Fase 3) harus didaftarkan **sebelum** `GET /api/listings/:id` (Task 4.2).

- [ ] **Step 1: Write the failing tests:**
  - `hanya iklan disetujui yang tampil`: satu iklan per status → `total === 1`.
  - `iklan pemilik diblokir tidak tampil`: iklan disetujui milik penjual `isBlocked: true` → `total === 0`.
  - `filter gabungan`: 3 iklan disetujui (rumah Bandung 900 juta 3 kamar, rumah Bandung 2 miliar 4 kamar, apartemen Jakarta 1 miliar) → `?propertyType=RUMAH&city=bandung&maxPrice=1000000000` → hanya yang pertama.
  - `urut termurah`: `?sort=price_asc` → harga naik.
  - `paginasi 12 per halaman`: 13 iklan → halaman 1 berisi 12, `totalPages === 2`; halaman 2 berisi 1.
  - `parameter ngawur ditolak dengan 400`: `?minPrice=abc`, `?page=-1`, `?propertyType=KASTIL` → masing-masing 400 dengan `error.message`. *(Review Focus #4)*
  - `minPrice lebih besar dari maxPrice` → 400 dengan pesan di atas.
  - `hasil pencarian tidak berisi whatsapp` → `listings[0].owner.whatsapp === undefined`.
- [ ] **Step 2:** `npm test -- listings-search`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan `searchListings(query)` di service.
- [ ] **Step 4:** `npm test`. Expected: PASS semua.
- [ ] **Step 5: Commit**: `git commit -m "feat(listings): pencarian publik dengan filter dan paginasi"`

---

### Task 4.2: API detail iklan

**Files:**
- Modify: `backend/src/modules/listings/listings.service.js`, `backend/src/modules/listings/listings.routes.js`
- Test: `backend/tests/listings-detail.test.js`

**Interfaces:**
- Consumes: `optionalAuth`, `toListing`
- Produces:
  - `GET /api/listings/:id` (`optionalAuth`) → `{ listing: ListingDTO }`.
    - Iklan publik (`DISETUJUI`, pemilik tidak diblokir): siapa pun bisa melihat; `owner.whatsapp` ada **hanya jika `req.user` tidak null**.
    - Iklan tidak publik: hanya pemilik atau admin yang bisa melihat (dengan whatsapp); selain itu 404 `"Iklan tidak ditemukan"` (bukan 403, agar keberadaannya tidak bocor).

- [ ] **Step 1: Write the failing tests:**
  - `pengunjung melihat detail tanpa whatsapp`: → 200, `listing.owner.whatsapp === undefined`, dan `JSON.stringify(res.body)` tidak memuat nomor penjual. *(Review Focus #2)*
  - `pembeli login melihat whatsapp` → `owner.whatsapp === '6281234567890'`.
  - `iklan menunggu tidak bisa dilihat orang lain` → pengunjung 404, pembeli 404, pemilik 200.
  - `admin bisa melihat iklan menunggu` → 200.
  - `id bukan angka` → 404.
- [ ] **Step 2:** `npm test -- listings-detail`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan `getListingForViewer(id, viewer)`.
- [ ] **Step 4:** `npm test`. Expected: PASS semua.
- [ ] **Step 5: Commit**: `git commit -m "feat(listings): detail iklan dengan whatsapp hanya untuk yang login"`

---

### Task 4.3: Beranda, halaman cari, dan detail

**Files:**
- Create: `frontend/src/components/ListingCard.jsx`, `frontend/src/components/SearchFilters.jsx`, `frontend/src/components/Pagination.jsx`, `frontend/src/components/PhotoGallery.jsx`, `frontend/src/components/ContactSellerButton.jsx`, `frontend/src/pages/SearchPage.jsx`, `frontend/src/pages/ListingDetailPage.jsx`
- Modify: `frontend/src/pages/HomePage.jsx`, `frontend/src/App.jsx`
- Test: `frontend/src/components/ContactSellerButton.test.jsx`, `frontend/src/pages/SearchPage.test.jsx`

**Interfaces:**
- Consumes: `formatRupiah`, `buildWhatsAppLink`, `useAuth`, label dari `constants/listing.js`
- Produces:
  - `<ListingCard listing>`: foto utama (rasio 4:3), harga (`formatRupiah`, + "/bulan" atau "/tahun" untuk sewa), judul, kota, ringkasan "3 KT · 2 KM · 120 m²" (tanah: hanya luas), label Jual/Sewa. Seluruh kartu menuju `/properti/:id`. Menyediakan slot untuk tombol ♡ (Fase 5).
  - `HomePage`: kolom cari (kata kunci + Jual/Sewa) yang mengarah ke `/cari?...`, lalu grid "Properti terbaru" (8 iklan dari `GET /listings?sort=newest`).
  - `SearchPage` (`/cari`): **filter disimpan di query string URL** (pakai `useSearchParams`), jadi hasil bisa dibagikan dan tombol Back berfungsi. Nama parameter URL sama dengan API (Task 4.1). Grid 12 kartu, `<Pagination>`, teks "Menampilkan N properti", kosong → "Tidak ada properti yang cocok. Coba ubah filter." Error 400 → tampilkan pesannya di atas grid.
  - `ListingDetailPage` (`/properti/:id`): `<PhotoGallery>` (foto besar + thumbnail), harga, judul, lokasi, tabel spesifikasi, deskripsi (pertahankan baris baru), nama penjual, `<ContactSellerButton>`. 404 → "Iklan tidak ditemukan atau sudah tidak tayang".
  - `<ContactSellerButton listing>`: jika `listing.owner.whatsapp` ada → tautan hijau "Hubungi via WhatsApp" ke `buildWhatsAppLink(...)` (`target="_blank" rel="noopener"`); jika user belum login → tautan "Masuk untuk menghubungi penjual" ke `/masuk?next=/properti/:id`.

- [ ] **Step 1: Write the failing tests:**
  - `ContactSellerButton untuk tamu`: user `null`, listing tanpa whatsapp → teks "Masuk untuk menghubungi penjual" dengan `href` `/masuk?next=/properti/5`.
  - `ContactSellerButton untuk yang login`: listing dengan whatsapp → `href` dimulai `https://wa.me/6281234567890`.
  - `SearchPage membaca filter dari URL`: render di `/cari?city=bandung&propertyType=RUMAH`, mock `apiFetch` → dipanggil dengan path yang memuat `city=bandung` dan `propertyType=RUMAH`; dropdown tipe menampilkan "Rumah".
- [ ] **Step 2:** `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5: Coba manual:** setujui 3 iklan lewat `npx prisma studio` (status → `DISETUJUI`) → tampil di beranda → cari dengan filter → salin URL ke tab baru, hasil sama → buka detail sebagai tamu (ajakan masuk) dan sebagai pembeli (tombol WhatsApp membuka wa.me dengan pesan terisi). Cek tampilan di lebar HP (DevTools 375 px).
- [ ] **Step 6: Commit**: `git commit -m "feat(frontend): beranda, pencarian, dan detail properti"`
