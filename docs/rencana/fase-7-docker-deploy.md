# Fase 7: Docker Penuh, README, dan Deploy

Baca dulu [README.md](README.md) (Global Constraints) dan [`../rancangan.md`](../rancangan.md) bagian 1 dan 8.

**Hasil fase ini:** `docker compose up` menjalankan database, backend, dan frontend sekaligus di komputer mana pun; README siap dibaca rekruter; aplikasi online dengan link publik.

---

### Task 7.1: Backend dan frontend di Docker

**Files:**
- Create: `backend/Dockerfile`, `backend/.dockerignore`, `backend/docker-entrypoint.sh`, `frontend/Dockerfile`, `frontend/.dockerignore`, `.env.example` (root)
- Modify: `docker-compose.yml`, `frontend/vite.config.js`

**Interfaces:**
- Produces:
  - `backend/Dockerfile`: base `node:22-alpine`, `npm ci --omit=dev` (pindahkan `prisma` ke `dependencies` agar `migrate deploy` tersedia), `npx prisma generate`, expose 3000. `docker-entrypoint.sh`: `npx prisma migrate deploy` lalu `node src/server.js`. Dockerfile yang sama dipakai Render (Task 7.3).
  - `frontend/Dockerfile` (untuk pengembangan): base `node:22-alpine`, `npm ci`, perintah `npm run dev -- --host 0.0.0.0`, expose 5173. Vite `server.watch.usePolling: true` agar perubahan file terdeteksi di Windows.
  - `docker-compose.yml` dengan tiga service:
    - `db` (seperti Fase 1) + `healthcheck` `pg_isready -U properti`.
    - `backend`: build `./backend`, `env_file: .env` (root), `DATABASE_URL=postgresql://properti:properti@db:5432/properti`, `depends_on: db (condition: service_healthy)`, port `3000:3000`.
    - `frontend`: build `./frontend`, `VITE_API_URL=http://localhost:3000`, volume `./frontend/src:/app/src` (perubahan langsung terlihat), port `5173:5173`.
  - `.env.example` di root: `JWT_SECRET`, `FRONTEND_URL=http://localhost:5173`, `CLOUDINARY_*`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

- [ ] **Step 1:** Tulis Dockerfile, `.dockerignore` (`node_modules`, `.env`, `dist`, `coverage`), entrypoint, dan compose.
- [ ] **Step 2:** Hentikan `npm run dev` yang masih jalan, lalu `docker compose down -v && docker compose up --build`.
  Expected: ketiga service jalan; log backend menunjukkan migrasi diterapkan; `http://localhost:3000/api/health` → `{"status":"ok"}`; `http://localhost:5173` menampilkan beranda.
- [ ] **Step 3:** `docker compose exec backend npx prisma db seed`. Expected: 12 iklan contoh tampil di beranda; admin bisa masuk.
- [ ] **Step 4:** Ubah satu teks di `frontend/src/pages/HomePage.jsx`. Expected: browser ikut berubah tanpa build ulang.
- [ ] **Step 5: Commit**: `git commit -m "feat(docker): jalankan seluruh aplikasi dengan docker compose"`

---

### Task 7.2: README untuk rekruter

**Files:**
- Modify: `README.md` (root)
- Create: `docs/screenshots/` (beranda, cari, detail, iklan saya, panel admin; PNG lebar 1280)

**Interfaces:**
- Produces: README dengan urutan bagian berikut:
  1. Nama + satu kalimat ("Marketplace jual beli dan sewa properti dengan moderasi admin") + **link demo** + akun demo pembeli dan penjual (akun admin tidak dipublikasikan; diganti GIF singkat alur admin).
  2. Screenshot.
  3. Fitur per peran (pengunjung, pembeli, penjual, admin).
  4. Teknologi + diagram sederhana `React → Express API → PostgreSQL`, `Cloudinary`.
  5. Keputusan teknis yang menarik dibahas di wawancara: hak akses di server, WhatsApp disembunyikan dari tamu, status iklan & alur moderasi, blokir langsung memutus sesi, harga `BigInt`.
  6. Menjalankan secara lokal: salin `.env.example` → `.env`, `docker compose up --build`, `docker compose exec backend npx prisma db seed`.
  7. Menjalankan tes: `cd backend && npm test`, `cd frontend && npm test`.
  8. Rencana berikutnya (dari rancangan: chat, peta, notifikasi email, pembayaran).

- [ ] **Step 1:** Ambil screenshot dari aplikasi yang jalan di Docker (data seed).
- [ ] **Step 2:** Tulis README.
- [ ] **Step 3:** Ikuti bagian "Menjalankan secara lokal" persis seperti tertulis di folder hasil `git clone` yang baru. Expected: aplikasi jalan tanpa langkah tambahan.
- [ ] **Step 4: Commit**: `git commit -m "docs: readme lengkap dengan screenshot"`

---

### Task 7.3: Deploy

**Files:**
- Modify: `backend/src/app.js` (`app.set('trust proxy', 1)` di production), `backend/src/lib/token.js` (cookie `sameSite: 'none'`, `secure: true` jika `NODE_ENV=production`)
- Create: `frontend/vercel.json`

**Interfaces:**
- Produces:
  - Database: proyek gratis di **Neon**, ambil connection string (`?sslmode=require`).
  - Backend: **Render** Web Service dari repo GitHub, root `backend`, runtime Docker (memakai `backend/Dockerfile`). Env: `NODE_ENV=production`, `DATABASE_URL` (Neon), `JWT_SECRET` (acak, panjang), `FRONTEND_URL` (URL Vercel), `CLOUDINARY_*`, `ADMIN_*`.
  - Frontend: **Vercel**, root `frontend`, env `VITE_API_URL` = URL Render. `vercel.json` berisi *rewrite* semua path ke `/index.html` agar refresh di `/properti/5` tidak 404.

- [ ] **Step 1:** Push repo ke GitHub (repo publik, karena akan dicantumkan di CV).
- [ ] **Step 2:** Buat database Neon; deploy backend di Render. Expected: `https://<render-url>/api/health` → `{"status":"ok"}`.
- [ ] **Step 3:** Jalankan seed sekali dari Render Shell: `npx prisma db seed`.
- [ ] **Step 4:** Deploy frontend di Vercel; isi `FRONTEND_URL` di Render dengan URL Vercel lalu redeploy backend.
- [ ] **Step 5: Coba alur lengkap di versi online** (dari HP juga): daftar pembeli → favorit → hubungi WhatsApp; daftar penjual → pasang iklan dengan foto; admin menyetujui → tayang. Refresh di halaman detail → tidak 404. Masuk tetap tersimpan setelah refresh (cookie lintas domain berfungsi).
- [ ] **Step 6:** Isi link demo di README. Commit: `git commit -m "chore: konfigurasi production dan link demo"` lalu push.

**Catatan:** layanan gratis Render "tidur" setelah 15 menit tanpa akses, jadi request pertama bisa lambat ±30 detik. Tulis hal ini di README supaya rekruter tidak mengira aplikasinya rusak.
