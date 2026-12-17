import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import applicationRoutes from './routes/applicationRoutes.js';
import healthRoutes from './routes/healthRoutes.js';

function parseAllowedOrigins(rawOrigin) {
  const value = rawOrigin || 'http://localhost:5173';
  const origins = value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  return origins.length === 1 ? origins[0] : origins;
}

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: parseAllowedOrigins(process.env.CLIENT_ORIGIN),
    })
  );

  app.use(express.json({ limit: '100kb' }));

  if (process.env.NODE_ENV !== 'test') {
    app.use((req, res, next) => {
      const start = Date.now();
      res.on('finish', () => {
        const ms = Date.now() - start;
        console.log(`${req.method} ${req.path} -> ${res.statusCode} (${ms}ms)`);
      });
      next();
    });
  }

  app.use('/api/health', healthRoutes);
  app.use('/api/applications', applicationRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
