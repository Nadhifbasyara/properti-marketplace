import prisma from '../lib/prisma.js';
import { HttpError } from '../lib/errors.js';
import { verifyToken } from '../lib/token.js';

// User selalu dimuat dari database, bukan dipercaya dari isi token,
// supaya blokir dan perubahan peran langsung berlaku.
async function findUserFromCookie(req) {
    const payload = verifyToken(req.cookies.token);
    if (!payload) return null;
    return prisma.user.findUnique({ where: { id: payload.sub } });
}

// Wajib login.
export async function authenticate(req, res, next) {
    const user = await findUserFromCookie(req);
    if (!user) {
        throw new HttpError(401, 'Silakan masuk terlebih dahulu');
    }
    if (user.isBlocked) {
        throw new HttpError(403, 'Akun Anda diblokir');
    }
    req.user = user;
    next();
}

// Boleh login, boleh tidak. Yang tidak sah dianggap tamu.
export async function optionalAuth(req, res, next) {
    const user = await findUserFromCookie(req);
    req.user = user && !user.isBlocked ? user : null;
    next();
}

// Dipasang setelah `authenticate`, misal: requireRole('PENJUAL', 'ADMIN')
export function requireRole(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            throw new HttpError(403, 'Anda tidak memiliki akses');
        }
        next();
    };
}
