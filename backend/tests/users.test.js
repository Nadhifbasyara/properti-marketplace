import { test, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import prisma from '../src/lib/prisma.js';
import { signToken } from '../src/lib/token.js';
import { createUser } from './helpers.js';

const cookieFor = (user) => `token=${signToken(user.id)}`;

function patchMe(user, data) {
  return request(createApp()).patch('/api/users/me').set('Cookie', cookieFor(user)).send(data);
}

function becomeSeller(user, data) {
  return request(createApp())
    .post('/api/users/me/become-seller')
    .set('Cookie', cookieFor(user))
    .send(data);
}

const createSeller = () => createUser({ role: 'PENJUAL', whatsapp: '6281234567890' });

test('pembeli mengubah nama', async () => {
  const user = await createUser({ whatsapp: '6281234567890' });

  const res = await patchMe(user, { name: 'Nama Baru' });

  expect(res.status).toBe(200);
  expect(res.body.user.name).toBe('Nama Baru');
  expect(res.body.user.whatsapp).toBe('6281234567890'); // yang tidak dikirim tidak berubah
});

test('pembeli boleh mengosongkan whatsapp', async () => {
  const user = await createUser({ whatsapp: '6281234567890' });

  const res = await patchMe(user, { whatsapp: '' });

  expect(res.status).toBe(200);
  expect(res.body.user.whatsapp).toBeNull();
});

test.each([[null], ['']])('penjual mengosongkan whatsapp (%j) ditolak', async (whatsapp) => {
  const user = await createSeller();

  const res = await patchMe(user, { whatsapp });

  expect(res.status).toBe(400);
  expect(res.body.error.message).toBe('Penjual wajib memiliki nomor WhatsApp');
  const saved = await prisma.user.findUnique({ where: { id: user.id } });
  expect(saved.whatsapp).toBe('6281234567890');
});

test('role dan email tidak bisa diubah lewat profil', async () => {
  const user = await createUser();

  const res = await patchMe(user, { name: 'Peretas', role: 'ADMIN', email: 'lain@mail.com' });

  expect(res.body.user.role).toBe('PEMBELI');
  expect(res.body.user.email).toBe(user.email);
});

test('pembeli upgrade dengan whatsapp', async () => {
  const user = await createUser();

  const res = await becomeSeller(user, { whatsapp: '0812-3456-7890' });

  expect(res.status).toBe(200);
  expect(res.body.user.role).toBe('PENJUAL');
  expect(res.body.user.whatsapp).toBe('6281234567890');
});

test('pembeli upgrade memakai whatsapp yang sudah tersimpan', async () => {
  const user = await createUser({ whatsapp: '6281234567890' });

  const res = await becomeSeller(user); // tanpa body

  expect(res.status).toBe(200);
  expect(res.body.user.role).toBe('PENJUAL');
  expect(res.body.user.whatsapp).toBe('6281234567890');
});

test('pembeli upgrade tanpa whatsapp sama sekali ditolak', async () => {
  const user = await createUser();

  const res = await becomeSeller(user, {});

  expect(res.status).toBe(400);
  expect(res.body.error.details.whatsapp).toBeTruthy();
});

test.each(['PENJUAL', 'ADMIN'])('%s tidak bisa upgrade', async (role) => {
  const user = await createUser({ role, whatsapp: '6281234567890' });

  const res = await becomeSeller(user, {});

  expect(res.status).toBe(400);
  expect(res.body.error.message).toBe('Akun ini tidak bisa diubah menjadi penjual');
});

test('tanpa login ditolak', async () => {
  const app = createApp();

  expect((await request(app).patch('/api/users/me').send({ name: 'Siapa' })).status).toBe(401);
  expect((await request(app).post('/api/users/me/become-seller')).status).toBe(401);
});
