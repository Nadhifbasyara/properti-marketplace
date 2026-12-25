import { test, expect } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';
import { createApp } from '../src/app.js';
import prisma from '../src/lib/prisma.js';
import { createUser } from './helpers.js';

const pembeli = {
  name: 'Budi',
  email: 'budi@mail.com',
  password: 'rahasia123',
  role: 'PEMBELI',
};

function daftar(data, agent = request(createApp())) {
  return agent.post('/api/auth/register').send(data);
}

async function createUserWithPassword(password, overrides = {}) {
  // cost 4 = paling rendah, supaya tes cepat
  return createUser({ passwordHash: await bcrypt.hash(password, 4), ...overrides });
}

test('daftar sebagai pembeli tanpa whatsapp berhasil', async () => {
  const res = await daftar(pembeli);

  expect(res.status).toBe(201);
  expect(res.body.user).toEqual({
    id: expect.any(Number),
    name: 'Budi',
    email: 'budi@mail.com',
    whatsapp: null,
    role: 'PEMBELI',
  });
  const cookie = res.headers['set-cookie'][0];
  expect(cookie).toContain('token=');
  expect(cookie).toContain('HttpOnly');
});

test('daftar sebagai penjual tanpa whatsapp ditolak', async () => {
  const res = await daftar({ ...pembeli, role: 'PENJUAL' });

  expect(res.status).toBe(400);
  expect(res.body.error.details.whatsapp).toBeTruthy();
});

test('daftar sebagai penjual menormalkan nomor', async () => {
  const res = await daftar({ ...pembeli, role: 'PENJUAL', whatsapp: '0812-3456-7890' });

  expect(res.status).toBe(201);
  expect(res.body.user.whatsapp).toBe('6281234567890');
});

test('nomor whatsapp ngawur ditolak', async () => {
  const res = await daftar({ ...pembeli, role: 'PENJUAL', whatsapp: '123' });

  expect(res.status).toBe(400);
  expect(res.body.error.details.whatsapp).toEqual(['Nomor WhatsApp tidak valid']);
});

test('daftar dengan role ADMIN ditolak', async () => {
  const res = await daftar({ ...pembeli, role: 'ADMIN' });

  expect(res.status).toBe(400);
  expect(res.body.error.details.role).toBeTruthy();
});

test('daftar tanpa body ditolak dengan 400, bukan 500', async () => {
  const res = await request(createApp()).post('/api/auth/register');

  expect(res.status).toBe(400);
});

test('email ganda ditolak walau beda huruf besar-kecil', async () => {
  const pertama = await daftar({ ...pembeli, email: 'Budi@Mail.com' });
  const kedua = await daftar({ ...pembeli, email: 'budi@mail.com' });

  expect(pertama.status).toBe(201);
  expect(kedua.status).toBe(409);
  expect(kedua.body.error.message).toBe('Email sudah terdaftar');
});

test('login benar lalu me mengembalikan user', async () => {
  const user = await createUserWithPassword('rahasia123');
  const agent = request.agent(createApp());

  const login = await agent
    .post('/api/auth/login')
    .send({ email: user.email.toUpperCase(), password: 'rahasia123' });
  const me = await agent.get('/api/auth/me');

  expect(login.status).toBe(200);
  expect(me.status).toBe(200);
  expect(me.body.user.email).toBe(user.email);
});

test('login salah memberi pesan yang sama untuk email dan password', async () => {
  const user = await createUserWithPassword('rahasia123');
  const app = createApp();

  const passwordSalah = await request(app)
    .post('/api/auth/login')
    .send({ email: user.email, password: 'salah-total' });
  const emailTakDikenal = await request(app)
    .post('/api/auth/login')
    .send({ email: 'hantu@mail.com', password: 'rahasia123' });

  for (const res of [passwordSalah, emailTakDikenal]) {
    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe('Email atau password salah');
  }
});

test('login akun diblokir', async () => {
  const user = await createUserWithPassword('rahasia123', { isBlocked: true });

  const res = await request(createApp())
    .post('/api/auth/login')
    .send({ email: user.email, password: 'rahasia123' });

  expect(res.status).toBe(403);
  expect(res.body.error.message).toBe('Akun Anda diblokir');
  expect(res.headers['set-cookie']).toBeUndefined();
});

test('logout menghapus sesi', async () => {
  const agent = request.agent(createApp());
  await daftar(pembeli, agent);
  expect((await agent.get('/api/auth/me')).status).toBe(200);

  const logout = await agent.post('/api/auth/logout');
  const me = await agent.get('/api/auth/me');

  expect(logout.status).toBe(204);
  expect(me.status).toBe(401);
  expect(me.body.error.message).toBe('Silakan masuk terlebih dahulu');
});

test('me menolak user yang diblokir setelah login', async () => {
  const agent = request.agent(createApp());
  const { body } = await daftar(pembeli, agent);
  await prisma.user.update({ where: { id: body.user.id }, data: { isBlocked: true } });

  const me = await agent.get('/api/auth/me');

  expect(me.status).toBe(403);
});

test('body JSON rusak ditolak dengan 400, bukan 500', async () => {
  const res = await request(createApp())
    .post('/api/auth/login')
    .set('Content-Type', 'application/json')
    .send('{"email": ');

  expect(res.status).toBe(400);
  expect(res.body.error.message).toBe('Format JSON tidak valid');
});
