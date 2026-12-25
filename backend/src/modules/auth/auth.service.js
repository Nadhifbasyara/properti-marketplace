import bcrypt from 'bcrypt';
import prisma from '../../lib/prisma.js';
import { HttpError } from '../../lib/errors.js';

const BCRYPT_COST = 10;

export async function registerUser({ password, ...data }) {
    const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

    try {
        return await prisma.user.create({ data: { ...data, passwordHash } });
    } catch (err) {
        // P2002 = melanggar @unique. Satu-satunya kolom unik yang diisi di sini adalah email.
        if (err.code === 'P2002') {
            throw new HttpError(409, 'Email sudah terdaftar');
        }
        throw err;
    }
}

export async function loginUser({ email, password }) {
    const user = await prisma.user.findUnique({ where: { email } });
    const isMatch = user !== null && (await bcrypt.compare(password, user.passwordHash));

    if (!isMatch) {
        throw new HttpError(401, 'Email atau password salah');
    }
    // Dicek setelah password, supaya status blokir hanya diketahui pemilik akun.
    if (user.isBlocked) {
        throw new HttpError(403, 'Akun Anda diblokir');
    }
    return user;
}
