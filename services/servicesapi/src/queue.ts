import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config({ path: '../../.env' });

export const redisConnection = new IORedis(
  process.env.REDIS_URL || 'redis://localhost:6379',
  { maxRetriesPerRequest: null }
);

export const musicGenerationQueue = new Queue('music-generation', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 2,
    backoff: {
      type: 'exponential',
      delay: 3000,
    },
    removeOnComplete: 100,
    removeOnFail: 200,
  },
});

export interface MusicJobPayload {
  trackId: string;
  versionId: string;
  userId: string;
  type: 'create' | 'edit';
  prompt: string;
  genre: string;
  mood: string;
  durationSec: number;
  preserveLyrics?: boolean;
  preserveVocals?: boolean;
  preserveInstrumental?: boolean;
  parentVersionId?: string | null;
}