import prisma from '../src/lib/prisma.js';

export async function resetDb() {
  await prisma.$executeRawUnsafe(
    'TRUNCATE "Favorite", "ListingPhoto", "Listing", "User" RESTART IDENTITY CASCADE'
  );
}

let counter = 0;

export async function createUser(overrides = {}) {
  counter++;
  return prisma.user.create({
    data: {
      name: 'Pengguna Tes',
      email: `user${counter}@tes.com`,
      passwordHash: 'belum-di-hash',
      role: 'PEMBELI',
      ...overrides,
    },
  });
}