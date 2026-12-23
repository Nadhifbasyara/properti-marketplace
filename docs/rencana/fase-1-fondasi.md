# Fase 1: Fondasi

Baca dulu [README.md](README.md) (Global Constraints) dan [`../rancangan.md`](../rancangan.md).

**Hasil fase ini:** repo git, PostgreSQL berjalan di Docker, backend Express menjawab `GET /api/health`, skema database lengkap sudah dimigrasi, dan frontend React kosong dengan router serta Tailwind.

Docker di fase ini **hanya untuk database**. Backend dan frontend dijalankan langsung dengan `npm run dev`; keduanya baru dimasukkan ke Docker di Fase 7.

---

### Task 1.1: Repo dan database di Docker

**Files:**
- Create: `.gitignore`, `docker-compose.yml`, `docker/init-test-db.sql`, `README.md` (sementara: judul + "dalam pengerjaan")

**Interfaces:**
- Produces: Postgres di `localhost:5432`, user `properti`, password `properti`, database `properti` (dev) dan `properti_test` (tes).

- [ ] **Step 1:** `git init` di `D:\properti-marketplace`. `.gitignore` berisi `node_modules/`, `.env`, `dist/`, `coverage/`.
- [ ] **Step 2:** Tulis `docker-compose.yml` dengan satu service `db`: image `postgres:16-alpine`, env `POSTGRES_USER=properti`, `POSTGRES_PASSWORD=properti`, `POSTGRES_DB=properti`, port `5432:5432`, volume bernama `pgdata`, dan mount `./docker/init-test-db.sql` ke `/docker-entrypoint-initdb.d/`.
- [ ] **Step 3:** `docker/init-test-db.sql` berisi `CREATE DATABASE properti_test;`
- [ ] **Step 4:** Jalankan `docker compose up -d db` lalu `docker compose exec db psql -U properti -c "\l"`.
  Expected: daftar database memuat `properti` dan `properti_test`.
- [ ] **Step 5: Commit**: `git add -A && git commit -m "chore: init repo dan postgres di docker"`

---

### Task 1.2: Backend Express dengan health check

**Files:**
- Create: `backend/package.json`, `backend/.env.example`, `backend/src/app.js`, `backend/src/server.js`, `backend/src/lib/errors.js`, `backend/src/middleware/errorHandler.js`, `backend/vitest.config.js`
- Test: `backend/tests/health.test.js`

**Interfaces:**
- Produces:
  - `createApp(): express.Application` (`src/app.js`): memasang `express.json()`, `cookie-parser`, `cors({ origin: process.env.FRONTEND_URL, credentials: true })`, router di `/api`, lalu 404 handler dan `errorHandler`. `server.js` hanya memanggil `createApp().listen(PORT)`.
  - `class HttpError extends Error { constructor(status: number, message: string, details?: object) }` (`src/lib/errors.js`)
  - `errorHandler(err, req, res, next)`: `HttpError` → status + format error global; `ZodError` → 400 `"Data tidak valid"` dengan `details` = `err.flatten().fieldErrors`; selain itu 500 `"Terjadi kesalahan pada server"` (log ke console).
  - Rute tak dikenal di bawah `/api` → 404 `"Halaman tidak ditemukan"`.

- [ ] **Step 1:** `npm init` di `backend/`, set `"type": "module"`, script `dev` (`node --watch src/server.js`), `start`, `test` (`vitest run`). Install `express cookie-parser cors dotenv zod` dan dev `vitest supertest`.
- [ ] **Step 2: Write the failing test** di `tests/health.test.js`:

```js
test('GET /api/health menjawab ok', async () => {
  const res = await request(createApp()).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: 'ok' });
});

test('rute tidak dikenal menjawab 404 berformat error', async () => {
  const res = await request(createApp()).get('/api/tidak-ada');
  expect(res.status).toBe(404);
  expect(res.body.error.message).toBe('Halaman tidak ditemukan');
});
```

- [ ] **Step 3:** `npm test`. Expected: FAIL (`createApp` belum ada).
- [ ] **Step 4:** Implementasikan `createApp`, `HttpError`, `errorHandler`, dan `GET /api/health`.
- [ ] **Step 5:** `npm test`. Expected: PASS.
- [ ] **Step 6:** `.env.example`: `PORT=3000`, `DATABASE_URL=postgresql://properti:properti@localhost:5432/properti`, `JWT_SECRET=ganti-dengan-string-acak`, `FRONTEND_URL=http://localhost:5173`, `CLOUDINARY_CLOUD_NAME=`, `CLOUDINARY_API_KEY=`, `CLOUDINARY_API_SECRET=`. Salin ke `.env`.
- [ ] **Step 7: Commit**: `git commit -m "feat(backend): express app dengan health check dan error handler"`

---

### Task 1.3: Skema database dengan Prisma

**Files:**
- Create: `backend/prisma/schema.prisma`, `backend/src/lib/prisma.js`, `backend/tests/setup.js`, `backend/tests/helpers.js`
- Modify: `backend/vitest.config.js`, `backend/package.json`
- Test: `backend/tests/db.test.js`

**Interfaces:**
- Produces:
  - `prisma` (default export dari `src/lib/prisma.js`): satu instance `PrismaClient`.
  - Model Prisma (field selain yang tertulis: `id Int @id @default(autoincrement())`, `createdAt`, `updatedAt`):
    - `User`: `name String`, `email String @unique`, `passwordHash String`, `whatsapp String?`, `role Role`, `isBlocked Boolean @default(false)`; relasi `listings`, `favorites`.
    - `Listing`: `title String`, `description String`, `transactionType TransactionType`, `rentPeriod RentPeriod?`, `propertyType PropertyType`, `price BigInt`, `province String`, `city String`, `address String`, `landArea Int`, `buildingArea Int?`, `bedrooms Int?`, `bathrooms Int?`, `status ListingStatus @default(MENUNGGU)`, `rejectionReason String?`, `ownerId Int` (relasi `owner User`, `onDelete: Cascade`); relasi `photos`, `favorites`. Index pada `[status, city]` dan `[status, createdAt]`.
    - `ListingPhoto`: `url String`, `publicId String`, `position Int` (0 = foto utama), `listingId Int` (`onDelete: Cascade`).
    - `Favorite`: `userId Int`, `listingId Int`, `createdAt`; `@@unique([userId, listingId])`; keduanya `onDelete: Cascade`.
    - Enum sesuai Global Constraints.
  - `tests/helpers.js`:
    - `resetDb(): Promise<void>`: menghapus semua baris (`TRUNCATE ... RESTART IDENTITY CASCADE`).
    - `createUser(overrides?: Partial<User>): Promise<User>`: default `role: 'PEMBELI'`, nama `'Pengguna Tes'`, email unik (pakai penghitung), `passwordHash: 'belum-di-hash'`. (Fase 2 Task 2.1 mengganti ini dengan hash bcrypt dari opsi `password`, default `'rahasia123'`.)
  - `vitest.config.js`: `test.env.DATABASE_URL` = `postgresql://properti:properti@localhost:5432/properti_test`, `fileParallelism: false`, `globalSetup: './tests/globalSetup.js'`, `setupFiles: ['./tests/setup.js']`.
  - `tests/globalSetup.js`: sekali sebelum semua tes, menjalankan `npx prisma migrate deploy` (lewat `execSync` dari `node:child_process`) dengan `DATABASE_URL` tes di `env`. Cara ini lintas-OS, tanpa paket tambahan.
  - `tests/setup.js`: `beforeEach(resetDb)` dan `afterAll(() => prisma.$disconnect())`.
  - Script npm: `db:migrate` (`prisma migrate dev`); `test` tetap `vitest run`.

- [ ] **Step 1:** Install `prisma` (dev) dan `@prisma/client`; `npx prisma init`.
- [ ] **Step 2:** Tulis `schema.prisma` sesuai Interfaces.
- [ ] **Step 3:** `npm run db:migrate -- --name init`. Expected: migrasi `prisma/migrations/*_init` terbuat dan sukses.
- [ ] **Step 4: Write the failing test** `tests/db.test.js`:

```js
test('harga di atas batas Int32 tersimpan utuh', async () => {
  const owner = await createUser({ role: 'PENJUAL', whatsapp: '6281234567890' });
  const listing = await prisma.listing.create({ data: { /* field wajib minimal */ price: 15_000_000_000n, ownerId: owner.id, /* ... */ } });
  expect(listing.price).toBe(15_000_000_000n);
});

test('pengguna yang sama tidak bisa memfavoritkan iklan dua kali', async () => {
  // buat user + listing, buat favorite dua kali
  await expect(prisma.favorite.create({ data })).rejects.toThrow();
});
```

- [ ] **Step 5:** `npm test`. Expected: FAIL sampai helpers dan setup ada; lalu implementasikan helpers/setup.
- [ ] **Step 6:** `npm test`. Expected: PASS (semua tes, termasuk health).
- [ ] **Step 7: Commit**: `git commit -m "feat(backend): skema prisma dan helper tes"`

---

### Task 1.4: Frontend React dengan router dan Tailwind

**Files:**
- Create: `frontend/` (dari template Vite `react`), `frontend/src/api/client.js`, `frontend/src/utils/format.js`, `frontend/src/components/Layout.jsx`, `frontend/src/pages/HomePage.jsx`, `frontend/src/pages/NotFoundPage.jsx`, `frontend/.env.example`
- Modify: `frontend/src/main.jsx`, `frontend/src/App.jsx`, `frontend/vite.config.js`
- Test: `frontend/src/utils/format.test.js`

**Interfaces:**
- Produces:
  - `apiFetch(path: string, options?: RequestInit & { json?: object }): Promise<any>` (`src/api/client.js`): memanggil `${import.meta.env.VITE_API_URL}/api${path}` dengan `credentials: 'include'`; `json` diubah jadi body JSON + header; respons tidak `ok` → melempar `ApiError` (`{ status: number, message: string, details?: object }`) dari format error global.
  - `formatRupiah(n: number): string` → `"Rp 1.250.000.000"`.
  - `buildWhatsAppLink(phone: string, listingTitle: string): string` → `https://wa.me/<phone>?text=<encoded "Halo, saya tertarik dengan <judul> yang Anda pasang.">`.
  - `<Layout>`: header (logo "PropertiKu", link Beranda/Cari, slot kanan untuk tombol akun di Fase 2), `<Outlet />`, footer.
  - Router di `App.jsx`: `/` → `HomePage` (sementara: judul saja), `*` → `NotFoundPage`.

- [ ] **Step 1:** `npm create vite@latest frontend -- --template react`; install `react-router` dan Tailwind 4 (`tailwindcss @tailwindcss/vite`); dev `vitest @testing-library/react @testing-library/jest-dom jsdom`. Set `test.environment: 'jsdom'` di `vite.config.js`.
- [ ] **Step 2: Write the failing test** `format.test.js`:

```js
test('formatRupiah', () => {
  expect(formatRupiah(1250000000)).toBe('Rp 1.250.000.000');
  expect(formatRupiah(15000000000)).toBe('Rp 15.000.000.000');
});

test('buildWhatsAppLink mengisi pesan dan membuang karakter non-angka', () => {
  expect(buildWhatsAppLink('+62 812-3456-7890', 'Rumah Asri'))
    .toBe('https://wa.me/6281234567890?text=Halo%2C%20saya%20tertarik%20dengan%20Rumah%20Asri%20yang%20Anda%20pasang.');
});
```

- [ ] **Step 3:** `npm test`. Expected: FAIL.
- [ ] **Step 4:** Implementasikan `format.js` (catatan: `Intl` id-ID bisa menghasilkan `Rp` + spasi tak-putus; normalkan ke spasi biasa), `client.js`, `Layout`, router.
- [ ] **Step 5:** `npm test`. Expected: PASS. `npm run dev` lalu buka `http://localhost:5173`. Expected: header + "PropertiKu" tampil dengan gaya Tailwind.
- [ ] **Step 6:** `.env.example`: `VITE_API_URL=http://localhost:3000`.
- [ ] **Step 7: Commit**: `git commit -m "feat(frontend): vite react dengan router, tailwind, dan helper format"`
