// Pilih kolom yang boleh keluar satu per satu, supaya kolom rahasia
// (passwordHash, isBlocked) tidak ikut terkirim tanpa sengaja.
export function toPublicUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        whatsapp: user.whatsapp,
        role: user.role,
    };
}
