import { test, expect } from 'vitest';
import prisma from '../src/lib/prisma.js';
import { createUser } from './helpers.js';

test('harga di atas batas Int32 tersimpan utuh', async () => {
  const owner = await createUser({ role: 'PENJUAL', whatsapp: '6281234567890' });

  const listing = await prisma.listing.create({
    data: {
      title: 'Rumah Mewah 2 Lantai di Menteng',
  description:
    'Rumah mewah 2 lantai di kawasan Menteng, lingkungan tenang dan aman. Dekat sekolah, rumah sakit, dan pusat perbelanjaan. Cocok untuk keluarga besar.',
  transactionType: 'JUAL',
  propertyType: 'RUMAH',
  province: 'DKI Jakarta',
  city: 'Jakarta Pusat',
  address: 'Jl. Contoh No. 10, Menteng',
  landArea: 300,
      price: 15_000_000_000n,
      ownerId: owner.id,
    },
  });

  expect(listing.price).toBe(15_000_000_000n);
});

test('pengguna yang sama tidak bisa memfavoritkan iklan dua kali', async () => {
  const owner = await createUser({ role: 'PENJUAL', whatsapp: '6281234567890' });
  const listing = await prisma.listing.create({ data: { 
    title: 'Rumah Mewah 2 Lantai di Menteng',
    description:
      'Rumah mewah 2 lantai di kawasan Menteng, lingkungan tenang dan aman. Dekat sekolah, rumah sakit, dan pusat perbelanjaan. Cocok untuk keluarga besar.',
    transactionType: 'JUAL',
    propertyType: 'RUMAH',
    province: 'DKI Jakarta',
    city: 'Jakarta Pusat',
    address: 'Jl. Contoh No. 10, Menteng',
    landArea: 300,
    price: 15_000_000_000n,
    ownerId: owner.id,
  } });
  const buyer = await createUser();

  const data = { userId: buyer.id, listingId: listing.id };   // id pembeli dan id iklan

  await prisma.favorite.create({ data });          // favorit pertama: harus berhasil
  await expect(prisma.favorite.create({ data })).rejects.toThrow();   // kedua: harus ditolak
});