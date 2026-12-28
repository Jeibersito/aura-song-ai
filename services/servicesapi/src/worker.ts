import { Worker } from 'bullmq';
import dotenv from 'dotenv';
import { pool } from './db';
import { redisConnection, type MusicJobPayload } from './queue';
import { getMusicProvider } from './providers/musicAdapter';

dotenv.config({ path: '../../.env' });

const worker = new Worker<MusicJobPayload>(
  'music-generation',
  async (job) => {
    const { trackId, versionId, prompt, genre, mood, durationSec, preserveVocals, preserveInstrumental } =
      job.data;

    await pool.query(
      `UPDATE track_versions SET status = 'processing' WHERE id = $1`,
      [versionId]
    );

    try {
      const provider = getMusicProvider();
      const result = await provider.generate({
        prompt,
        genre,
        mood,
        durationSec,
        preserveVocals,
        preserveInstrumental,
      });

      await pool.query(
        `UPDATE track_versions
         SET status = 'ready',
             provider = $1,
             mp3_url = $2,
             wav_url = $3,
             stems = $4::jsonb
         WHERE id = $5`,
        [
          result.provider,
          result.mp3Url,
          result.wavUrl || null,
          JSON.stringify(result.stems || {}),
          versionId,
        ]
      );

      await pool.query(
        `UPDATE tracks SET current_version_id = $1, updated_at = NOW() WHERE id = $2`,
        [versionId, trackId]
      );
    } catch (error) {
      console.error(`Error procesando versión ${versionId}:`, error);
      await pool.query(
        `UPDATE track_versions SET status = 'failed' WHERE id = $1`,
        [versionId]
      );
      throw error;
    }
  },
  { connection: redisConnection, concurrency: 2 }
);

worker.on('completed', (job) => {
  console.log(`Trabajo completado: ${job.id} (versión ${job.data.versionId})`);
});

worker.on('failed', (job, err) => {
  console.error(`Trabajo fallido: ${job?.id}`, err.message);
});