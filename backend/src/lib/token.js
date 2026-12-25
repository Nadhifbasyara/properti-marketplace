import jwt from 'jsonwebtoken';

const COOKIE_NAME = 'token';
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 hari

export function signToken(userId) {
    return jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, {
        algorithm: 'HS256',
        expiresIn: MAX_AGE_SECONDS,
    });
}

// Mengembalikan null (bukan melempar error) kalau token palsu atau kedaluwarsa.
export function verifyToken(token) {
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
        return { sub: Number(payload.sub) };
    } catch {
        return null;
    }
}

function cookieOptions() {
    const isProduction = process.env.NODE_ENV === 'production';
    return {
        httpOnly: true,
        // Di production, frontend dan backend beda domain, jadi butuh 'none' + HTTPS.
        sameSite: isProduction ? 'none' : 'lax',
        secure: isProduction,
    };
}

export function setAuthCookie(res, token) {
    res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: MAX_AGE_SECONDS * 1000 });
}

export function clearAuthCookie(res) {
    res.clearCookie(COOKIE_NAME, cookieOptions());
}
