import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { checkDatabaseConnection } from './db';
import { tracksRouter } from './routes/tracks';

dotenv.config({ path: '../../.env' });

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors({ origin: process.env.APP_URL || 'http://localhost:3000' }));
app.use(express.json({ limit: '5mb' }));

app.get('/health', async (_req, res) => {
  const dbOk = await checkDatabaseConnection();
  return res.status(dbOk ? 200 : 503).json({
    status: dbOk ? 'ok' : 'degraded',
    database: dbOk ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/tracks', tracksRouter);

app.listen(port, () => {
  console.log(`API lista en http://localhost:${port}`);
});