import express from "express";
import { HttpError } from './lib/errors.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
    const app = express();
        app.use(express.json());

        app.get('/api/health', (req, res) => {
            res.status(200).json({ status: 'ok' });
        });

    app.use((req, res, next) => {
        next(new HttpError(404, 'Halaman tidak ditemukan'));
    });

    app.use(errorHandler);

    return app;
}