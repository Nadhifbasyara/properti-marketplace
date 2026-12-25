import { test, expect } from 'vitest';
import express from 'express';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import prisma from '../src/lib/prisma.js';
import { signToken } from '../src/lib/token.js';
import { authenticate, optionalAuth, requireRole } from '../src/middleware/auth.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { createUser } from './helpers.js';

// Aplikasi mini: GET /x dijaga middleware yang sedang dites.
function getX(middlewares, token) {
  const app = express();
  app.use(cookieParser());
  app.get('/x', ...middlewares, (req, res) => res.json(req.user?.id ?? null));
  app.use(errorHandler);

  const req = request(app).get('/x');
  return token ? req.set('Cookie', `token=${token}`) : req;
}

test('authenticate tanpa cookie ditolak', async () => {
  const res = await getX([authenticate]);

  expect(res.status).toBe(401);
  expect(res.body.error.message).toBe('Silakan masuk terlebih dahulu');
});

test('authenticate dengan cookie palsu ditolak', async () => {
  const res = await getX([authenticate], 'abc');

  expect(res.status).toBe(401);
});

test('authenticate dengan cookie sah mengisi req.user', async () => {
  const user = await createUser();

  const res = await getX([authenticate], signToken(user.id));

  expect(res.status).toBe(200);
  expect(res.body).toBe(user.id);
});

test('token milik user yang sudah dihapus ditolak', async () => {
  const user = await createUser();
  const token = signToken(user.id);
  await prisma.user.delete({ where: { id: user.id } });

  const res = await getX([authenticate], token);

  expect(res.status).toBe(401);
});

test('diblokir setelah login tetap ditolak', async () => {
  const user = await createUser();
  const token = signToken(user.id);
  await prisma.user.update({ where: { id: user.id }, data: { isBlocked: true } });

  const res = await getX([authenticate], token);

  expect(res.status).toBe(403);
  expect(res.body.error.message).toBe('Akun Anda diblokir');
});

test("requireRole('PENJUAL') menolak pembeli", async () => {
  const user = await createUser({ role: 'PEMBELI' });

  const res = await getX([authenticate, requireRole('PENJUAL')], signToken(user.id));

  expect(res.status).toBe(403);
  expect(res.body.error.message).toBe('Anda tidak memiliki akses');
});

test("requireRole('PENJUAL') menerima penjual", async () => {
  const user = await createUser({ role: 'PENJUAL', whatsapp: '6281234567890' });

  const res = await getX([authenticate, requireRole('PENJUAL')], signToken(user.id));

  expect(res.status).toBe(200);
});

test('optionalAuth tanpa cookie tetap lanjut', async () => {
  const res = await getX([optionalAuth]);

  expect(res.status).toBe(200);
  expect(res.body).toBeNull();
});

test('optionalAuth dengan cookie sah mengisi req.user', async () => {
  const user = await createUser();

  const res = await getX([optionalAuth], signToken(user.id));

  expect(res.body).toBe(user.id);
});

test('optionalAuth menganggap user diblokir sebagai tamu', async () => {
  const user = await createUser({ isBlocked: true });

  const res = await getX([optionalAuth], signToken(user.id));

  expect(res.status).toBe(200);
  expect(res.body).toBeNull();
});
