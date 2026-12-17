import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

router.get('/', (_req, res) => {
  const readyStateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  const dbState = readyStateMap[mongoose.connection.readyState] || 'unknown';
  res.json({
    status: 'ok',
    database: dbState,
    timestamp: new Date().toISOString(),
  });
});

export default router;
