import express from "express";
import { HttpError } from './lib/errors.js';
import { errorHandler } from './middleware/errorHandler.js';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';

export function createApp() {
    const app = express();
        app.use(express.json());
        app.use(cookieParser());
        app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));

        app.get('/api/health', (req, res) => {
            res.status(200).json({ status: 'ok' });
        });

        app.use('/api/auth', authRoutes);
        app.use('/api/users', usersRoutes);

    app.use((req, res, next) => {
        next(new HttpError(404, 'Halaman tidak ditemukan'));
    });

    app.use(errorHandler);

    return app;
}