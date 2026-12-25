import { z } from 'zod';
import { nameSchema, whatsappSchema } from '../auth/auth.schemas.js';

// Kolom form yang dikosongkan terkirim sebagai '', artinya sama dengan null.
const clearableWhatsapp = z.preprocess(
    (value) => (value === '' ? null : value),
    whatsappSchema.nullable(),
);

// Kolom lain (role, email, ...) dibuang oleh Zod, jadi tidak bisa ikut diubah.
export const updateProfileSchema = z.object({
    name: nameSchema.optional(),
    whatsapp: clearableWhatsapp.optional(),
});

export const becomeSellerSchema = z.object({
    whatsapp: clearableWhatsapp.optional(),
});
