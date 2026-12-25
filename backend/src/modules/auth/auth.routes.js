import { Router } from 'express';
import { toPublicUser } from '../../lib/serializers.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../../lib/token.js';
import { authenticate } from '../../middleware/auth.js';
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

router.get('/me', authenticate, (req, res) => {
    res.json({ user: toPublicUser(req.user) });
});

export default router;
