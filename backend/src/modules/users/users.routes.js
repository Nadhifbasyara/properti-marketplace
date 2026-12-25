import { Router } from 'express';
import prisma from '../../lib/prisma.js';
import { HttpError } from '../../lib/errors.js';
import { toPublicUser } from '../../lib/serializers.js';
import { authenticate } from '../../middleware/auth.js';
import { becomeSellerSchema, updateProfileSchema } from './users.schemas.js';

const router = Router();

router.use(authenticate); // semua rute di file ini wajib login

function whatsappRequired() {
    const message = 'Penjual wajib memiliki nomor WhatsApp';
    return new HttpError(400, message, { whatsapp: [message] });
}

router.patch('/me', async (req, res) => {
    const data = updateProfileSchema.parse(req.body);
    // null = sengaja dikosongkan; undefined = tidak dikirim, jadi tidak diubah.
    if (req.user.role === 'PENJUAL' && data.whatsapp === null) {
        throw whatsappRequired();
    }

    const user = await prisma.user.update({ where: { id: req.user.id }, data });
    res.json({ user: toPublicUser(user) });
});

router.post('/me/become-seller', async (req, res) => {
    if (req.user.role !== 'PEMBELI') {
        throw new HttpError(400, 'Akun ini tidak bisa diubah menjadi penjual');
    }

    const input = becomeSellerSchema.parse(req.body ?? {}); // body boleh tidak ada
    const whatsapp = input.whatsapp ?? req.user.whatsapp;
    if (!whatsapp) {
        throw whatsappRequired();
    }

    const user = await prisma.user.update({
        where: { id: req.user.id },
        data: { role: 'PENJUAL', whatsapp },
    });
    res.json({ user: toPublicUser(user) });
});

export default router;
