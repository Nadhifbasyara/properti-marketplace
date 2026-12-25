import { ZodError, flattenError } from 'zod';
import { HttpError } from '../lib/errors.js';

export function errorHandler(err, req, res, next) {
    if (err instanceof HttpError) {
        return res.status(err.status).json({
            error: { message: err.message, details: err.details },
        });
    }

    if (err instanceof ZodError) {
        return res.status(400).json({
            error: { message: 'Data tidak valid', details: flattenError(err).fieldErrors },
        });
    }

    // Dilempar express.json() kalau body bukan JSON yang sah.
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: { message: 'Format JSON tidak valid' } });
    }

    console.error(err);
    res.status(500).json({
        error: { message: 'Terjadi kesalahan pada server' },
    });
}
