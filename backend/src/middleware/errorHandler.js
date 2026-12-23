import {HttpError} from "../lib/errors.js";

export function errorHandler(err, req, res, next) {
    if (err instanceof HttpError) {
        return res.status(err.status).json({ 
            error: { message: err.message, details: err.details } 
        });
    }

    console.error(err);
    res.status(500).json({
        error: { message: 'Terjadi kesalahan pada server'},
    });
}