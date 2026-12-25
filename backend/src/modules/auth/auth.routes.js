import { Router } from 'express';
import prisma from '../../lib/prisma.js';
import { HttpError } from '../../lib/errors.js';
import { toPublicUser } from '../../lib/serializers.js';
import { clearAuthCookie, setAuthCookie, signToken, verifyToken } from '../../lib/token.js';
import { loginSchema, registerSchema } from './auth.schemas.js';
import { loginUser, registerUser } from './auth.service.js';

const router = Router();

router.post('/register', async (req, res) => {
    const user = await registerUser(registerSchema.parse(req.body));
    setAuthCookie(res, signToken(user.id));
    res.status(201).json({ user: toPublicUser(user) });
});

router.post('/login', async (req, res) => {
    const user = await loginUser(loginSchema.parse(req.body));
    setAuthCookie(res, signToken(user.id));
    res.json({ user: toPublicUser(user) });
});

router.post('/logout', (req, res) => {
    clearAuthCookie(res);
    res.status(204).end();
});

// Sementara: pengecekan ini pindah ke middleware `authenticate` di Task 2.2.
router.get('/me', async (req, res) => {
    const payload = verifyToken(req.cookies.token);
    const user = payload && (await prisma.user.findUnique({ where: { id: payload.sub } }));
    if (!user) {
        throw new HttpError(401, 'Silakan masuk terlebih dahulu');
    }
    res.json({ user: toPublicUser(user) });
});

export default router;
