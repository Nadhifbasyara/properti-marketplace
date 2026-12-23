import { beforeEach, afterAll } from 'vitest';
import prisma from '../src/lib/prisma.js';
import { resetDb } from './helpers.js';

beforeEach(resetDb);                       // kosongkan database sebelum SETIAP tes
afterAll(() => prisma.$disconnect());        // tutup koneksi setelah semua tes selesai