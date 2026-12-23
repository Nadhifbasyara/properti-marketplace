# Fase 2: Autentikasi dan Peran

Baca dulu [README.md](README.md) (Global Constraints) dan [`../rancangan.md`](../rancangan.md) bagian 4.

**Hasil fase ini:** pengguna bisa mendaftar sebagai pembeli atau penjual, masuk, keluar, mengubah profil, dan pembeli bisa upgrade jadi penjual. Middleware peran siap dipakai fase-fase berikutnya.

---

### Task 2.1: API daftar, masuk, keluar, dan "saya"

**Files:**
- Create: `backend/src/modules/auth/auth.routes.js`, `backend/src/modules/auth/auth.schemas.js`, `backend/src/modules/auth/auth.service.js`, `backend/src/lib/token.js`, `backend/src/lib/serializers.js`
- Modify: `backend/src/app.js` (pasang router `/api/auth`)
- Test: `backend/tests/auth.test.js`

**Interfaces:**
- Consumes: `prisma`, `HttpError`, `createUser`, `resetDb` (Fase 1)
- Produces:
  - `signToken(userId: number): string` dan `verifyToken(token: string): { sub: number } | null` (`src/lib/token.js`, JWT HS256, `JWT_SECRET`, kedaluwarsa 7 hari).
  - `setAuthCookie(res, token)` dan `clearAuthCookie(res)` (`src/lib/token.js`, aturan cookie dari Global Constraints).
  - `toPublicUser(user): { id, name, email, whatsapp, role }` (`src/lib/serializers.js`). `passwordHash` dan `isBlocked` tidak pernah ikut.
  - `normalizeWhatsapp(input: string): string` (`auth.schemas.js`): buang non-angka; awalan `0` → `62`; hasil harus cocok `/^62\d{8,13}$/` atau Zod error `"Nomor WhatsApp tidak valid"`.
  - Endpoint:
    - `POST /api/auth/register` body `{ name (2–80), email, password (min 8), role: 'PEMBELI'|'PENJUAL', whatsapp? }` → 201 `{ user }` + cookie. `whatsapp` wajib jika `PENJUAL`. `role: 'ADMIN'` → 400. Email sudah dipakai → 409 `"Email sudah terdaftar"`. Email disimpan huruf kecil.
    - `POST /api/auth/login` body `{ email, password }` → 200 `{ user }` + cookie. Salah → 401 `"Email atau password salah"` (pesan sama untuk email tak dikenal dan password salah). Diblokir → 403 `"Akun Anda diblokir"`.
    - `POST /api/auth/logout` → 204, cookie dihapus.
    - `GET /api/auth/me` → 200 `{ user }` atau 401 `"Silakan masuk terlebih dahulu"` (memakai `authenticate` dari Task 2.2).

- [ ] **Step 1:** Install `bcrypt jsonwebtoken`.
- [ ] **Step 2: Write the failing tests** di `tests/auth.test.js` (pakai `request.agent(createApp())` agar cookie terbawa):
  - `daftar sebagai pembeli tanpa whatsapp berhasil`: 201, `body.user.role === 'PEMBELI'`, header `set-cookie` memuat `token=` dan `HttpOnly`, `body.user.passwordHash` undefined.
  - `daftar sebagai penjual tanpa whatsapp ditolak`: 400, `body.error.details.whatsapp` ada.
  - `daftar sebagai penjual menormalkan nomor`: whatsapp `'0812-3456-7890'` → `body.user.whatsapp === '6281234567890'`.
  - `daftar dengan role ADMIN ditolak`: 400.
  - `email ganda ditolak`: daftar dua kali `Budi@Mail.com` lalu `budi@mail.com` → kedua 409 `"Email sudah terdaftar"`.
  - `login benar lalu me mengembalikan user`: 200, lalu `GET /api/auth/me` → 200 dengan email yang sama.
  - `login salah`: password salah dan email tak dikenal → keduanya 401 dengan pesan sama.
  - `login akun diblokir`: `createUser({ isBlocked: true })` → 403 `"Akun Anda diblokir"`.
  - `logout menghapus sesi`: login, logout (204), lalu `me` → 401.
- [ ] **Step 3:** `npm test -- auth`. Expected: FAIL.
- [ ] **Step 4:** Implementasikan skema Zod, service (`registerUser`, `loginUser`, bcrypt cost 10), token, serializer, dan rute.
- [ ] **Step 5:** `npm test`. Expected: PASS semua.
- [ ] **Step 6: Commit**: `git commit -m "feat(auth): daftar, masuk, keluar, dan me"`

---

### Task 2.2: Middleware login dan peran

**Files:**
- Create: `backend/src/middleware/auth.js`
- Test: `backend/tests/middleware-auth.test.js`

**Interfaces:**
- Produces (`src/middleware/auth.js`):
  - `authenticate`: baca cookie `token` → `verifyToken` → **muat user dari database setiap request** → `req.user = user`. Tanpa/tidak valid/user tak ada → 401 `"Silakan masuk terlebih dahulu"`. `user.isBlocked` → 403 `"Akun Anda diblokir"`.
  - `optionalAuth`: seperti `authenticate`, tapi kondisi gagal apa pun → `req.user = null` dan lanjut (tidak pernah error).
  - `requireRole(...roles: Role[])`: dipasang setelah `authenticate`; peran tidak cocok → 403 `"Anda tidak memiliki akses"`.

- [ ] **Step 1: Write the failing tests.** Pasang rute uji coba hanya di tes: buat `express()` kecil yang memakai `cookieParser`, middleware ini, `errorHandler`, dan rute `GET /x` yang mengembalikan `req.user?.id ?? null`.
  - `authenticate tanpa cookie` → 401.
  - `authenticate dengan cookie palsu` (`token=abc`) → 401.
  - `diblokir setelah login tetap ditolak`: buat user, buat cookie dengan `signToken(user.id)`, lalu `prisma.user.update({ isBlocked: true })`, request → 403 `"Akun Anda diblokir"`. *(Review Focus #3)*
  - `requireRole('PENJUAL') menolak pembeli` → 403; `menerima penjual` → 200.
  - `optionalAuth tanpa cookie` → 200 body `null`; `dengan cookie user diblokir` → 200 body `null`.
- [ ] **Step 2:** `npm test -- middleware`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan ketiga middleware; ubah `GET /api/auth/me` agar memakai `authenticate`.
- [ ] **Step 4:** `npm test`. Expected: PASS semua.
- [ ] **Step 5: Commit**: `git commit -m "feat(auth): middleware authenticate, optionalAuth, requireRole"`

---

### Task 2.3: API profil dan upgrade ke penjual

**Files:**
- Create: `backend/src/modules/users/users.routes.js`
- Modify: `backend/src/app.js` (pasang `/api/users`)
- Test: `backend/tests/users.test.js`

**Interfaces:**
- Consumes: `authenticate`, `normalizeWhatsapp`, `toPublicUser`
- Produces:
  - `PATCH /api/users/me` body `{ name?, whatsapp? }` → 200 `{ user }`. Penjual mengosongkan whatsapp (`null` atau `''`) → 400 `"Penjual wajib memiliki nomor WhatsApp"`.
  - `POST /api/users/me/become-seller` body `{ whatsapp? }` → 200 `{ user }` dengan `role: 'PENJUAL'`. Whatsapp dari body, atau yang sudah tersimpan; kalau tidak ada keduanya → 400. Sudah penjual atau admin → 400 `"Akun ini tidak bisa diubah menjadi penjual"`.

- [ ] **Step 1: Write the failing tests:**
  - `pembeli mengubah nama` → 200, nama baru.
  - `penjual mengosongkan whatsapp ditolak` → 400.
  - `pembeli upgrade dengan whatsapp` → 200, role `PENJUAL`, nomor dinormalkan.
  - `pembeli upgrade tanpa whatsapp sama sekali` → 400.
  - `penjual upgrade lagi ditolak` → 400.
  - `tanpa login` → 401.
- [ ] **Step 2:** `npm test -- users`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan rute.
- [ ] **Step 4:** `npm test`. Expected: PASS semua.
- [ ] **Step 5: Commit**: `git commit -m "feat(users): ubah profil dan upgrade ke penjual"`

---

### Task 2.4: Halaman daftar, masuk, profil, dan proteksi rute

**Files:**
- Create: `frontend/src/context/AuthContext.jsx`, `frontend/src/components/ProtectedRoute.jsx`, `frontend/src/components/AccountMenu.jsx`, `frontend/src/pages/RegisterPage.jsx`, `frontend/src/pages/LoginPage.jsx`, `frontend/src/pages/ProfilePage.jsx`
- Modify: `frontend/src/App.jsx`, `frontend/src/main.jsx`, `frontend/src/components/Layout.jsx`
- Test: `frontend/src/components/ProtectedRoute.test.jsx`, `frontend/src/pages/RegisterPage.test.jsx`

**Interfaces:**
- Consumes: `apiFetch`, endpoint Task 2.1 dan 2.3
- Produces:
  - `<AuthProvider>` dan `useAuth(): { user: PublicUser | null, loading: boolean, login(email, password), register(data), logout(), updateProfile(data), becomeSeller(whatsapp?) }`. Saat mount memanggil `GET /auth/me` (401 → `user = null`, bukan error).
  - `<ProtectedRoute roles?: Role[]>`: saat `loading` tampilkan "Memuat…"; belum login → redirect ke `/masuk?next=<path sekarang>`; peran tidak cocok → tampilkan "Anda tidak memiliki akses ke halaman ini"; selain itu `<Outlet />`.
  - Rute: `/daftar`, `/masuk` (setelah berhasil → ke `next` atau `/`), `/profil` (login, peran apa pun).
  - `<AccountMenu>` di header: belum login → "Masuk" / "Daftar"; sudah login → nama + menu (Profil, Keluar; link peran lain ditambahkan di fase berikutnya).
  - `RegisterPage`: pilihan peran berbentuk dua kartu/radio "Saya ingin membeli/menyewa" (PEMBELI) dan "Saya ingin menjual/menyewakan" (PENJUAL); kolom WhatsApp muncul dan wajib hanya jika PENJUAL. Error dari `details` ditampilkan di bawah kolomnya.
  - `ProfilePage`: ubah nama/WhatsApp; untuk pembeli ada kartu "Jadi penjual" dengan kolom WhatsApp dan tombol.

- [ ] **Step 1: Write the failing tests** (mock `apiFetch` dengan `vi.mock`):
  - `ProtectedRoute mengarahkan tamu ke /masuk dengan next`: render di `MemoryRouter` pada `/profil` dengan user `null` → lokasi menjadi `/masuk?next=%2Fprofil`.
  - `ProtectedRoute menolak peran salah`: user PEMBELI, `roles={['PENJUAL']}` → teks "Anda tidak memiliki akses ke halaman ini".
  - `RegisterPage menampilkan kolom WhatsApp hanya untuk penjual`: awalnya tidak ada label "Nomor WhatsApp"; klik pilihan penjual → label muncul.
- [ ] **Step 2:** `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan context, komponen, dan halaman.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5: Coba manual** (backend + frontend jalan): daftar sebagai pembeli → masuk otomatis, nama tampil di header → buka Profil → "Jadi penjual" → peran berubah. Keluar → buka `/profil` → diarahkan ke `/masuk`.
- [ ] **Step 6: Commit**: `git commit -m "feat(frontend): auth context, halaman daftar/masuk/profil, rute terproteksi"`
