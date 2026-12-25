import { z } from 'zod';

// '0812-3456-7890' -> '6281234567890'
export function normalizeWhatsapp(input) {
    return input.replace(/\D/g, '').replace(/^0/, '62');
}

export const whatsappSchema = z
    .string('Nomor WhatsApp wajib diisi')
    .transform(normalizeWhatsapp)
    .refine((value) => /^62\d{8,13}$/.test(value), 'Nomor WhatsApp tidak valid');

export const nameSchema = z
    .string('Nama wajib diisi')
    .trim()
    .min(2, 'Nama minimal 2 karakter')
    .max(80, 'Nama maksimal 80 karakter');

const emailSchema = z
    .string('Email wajib diisi')
    .trim()
    .toLowerCase()
    .pipe(z.email('Email tidak valid'));

const accountFields = {
    name: nameSchema,
    email: emailSchema,
    password: z.string('Password wajib diisi').min(8, 'Password minimal 8 karakter'),
};

// Aturan WhatsApp bergantung pada role. ADMIN tidak ada di daftar, jadi otomatis ditolak.
export const registerSchema = z.discriminatedUnion(
    'role',
    [
        z.object({
            ...accountFields,
            role: z.literal('PEMBELI'),
            whatsapp: whatsappSchema.optional(),
        }),
        z.object({
            ...accountFields,
            role: z.literal('PENJUAL'),
            whatsapp: whatsappSchema,
        }),
    ],
    'Pilih peran pembeli atau penjual',
);

export const loginSchema = z.object({
    email: emailSchema,
    password: z.string('Password wajib diisi').min(1, 'Password wajib diisi'),
});
