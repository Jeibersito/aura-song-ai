import { Router } from 'express';
import crypto from 'crypto';
import { createTrackSchema, editTrackVersionSchema } from '@aimusic/shared';
import { pool } from '../db';
import { musicGenerationQueue } from '../queue';

export const tracksRouter = Router();

// Crear canción nueva (versión 1 del árbol DAG)
tracksRouter.post('/', async (req, res) => {
  const parsed = createTrackSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const data = parsed.data;
  const userId = req.header('x-user-id'); // En producción vendrá del JWT
  if (!userId) {
    return res.status(401).json({ error: 'Usuario no autenticado' });
  }

  const shareSlug = crypto.randomBytes(6).toString('hex');
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const trackRes = await client.query(
      `INSERT INTO tracks (user_id, title, share_slug, gift_message)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, data.title, shareSlug, data.dedication || null]
    );
    const track = trackRes.rows[0];

    const versionRes = await client.query(
      `INSERT INTO track_versions
       (track_id, parent_version_id, version_number, lyrics, genre, mood, duration_sec, status)
       VALUES ($1, NULL, 1, $2, $3, $4, $5, 'queued')
       RETURNING *`,
      [
        track.id,
        data.lyrics || null,
        data.genre,
        `${data.currentMood} -> ${data.targetMood}`,
        data.durationSec,
      ]
    );
    const version = versionRes.rows[0];

    await client.query(
      `UPDATE tracks SET current_version_id = $1 WHERE id = $2`,
      [version.id, track.id]
    );

    await client.query('COMMIT');

    await musicGenerationQueue.add('generate', {
      trackId: track.id,
      versionId: version.id,
      userId,
      type: 'create',
      prompt: `${data.mode} | ${data.currentMood} -> ${data.targetMood} | ${data.ideaOrStory || ''}`,
      genre: data.genre,
      mood: data.targetMood,
      durationSec: data.durationSec,
    });

    return res.status(201).json({ track, version });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    return res.status(500).json({ error: 'Error creando la canción' });
  } finally {
    client.release();
  }
});

// Editar una versión existente (crea una nueva rama sin borrar la anterior)
tracksRouter.post('/:trackId/versions/:parentVersionId/edit', async (req, res) => {
  const parsed = editTrackVersionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() });
  }

  const { trackId, parentVersionId } = req.params;
  const userId = req.header('x-user-id');
  if (!userId) {
    return res.status(401).json({ error: 'Usuario no autenticado' });
  }

  const data = parsed.data;
  const parentRes = await pool.query(
    `SELECT * FROM track_versions WHERE id = $1 AND track_id = $2`,
    [parentVersionId, trackId]
  );

  if (parentRes.rowCount === 0) {
    return res.status(404).json({ error: 'Versión base no encontrada' });
  }

  const parent = parentRes.rows[0];
  const countRes = await pool.query(
    `SELECT COALESCE(MAX(version_number), 0)::int AS max_ver FROM track_versions WHERE track_id = $1`,
    [trackId]
  );
  const nextVersionNumber = countRes.rows[0].max_ver + 1;

  const newVerRes = await pool.query(
    `INSERT INTO track_versions
     (track_id, parent_version_id, version_number, edit_instruction, lyrics, genre, mood, tempo_bpm, duration_sec, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'queued')
     RETURNING *`,
    [
      trackId,
      parentVersionId,
      nextVersionNumber,
      data.instruction,
      data.preserveLyrics ? parent.lyrics : null,
      data.targetGenre || parent.genre,
      parent.mood,
      data.targetTempoBpm || parent.tempo_bpm,
      parent.duration_sec,
    ]
  );
  const newVersion = newVerRes.rows[0];

  await musicGenerationQueue.add('edit', {
    trackId,
    versionId: newVersion.id,
    userId,
    type: 'edit',
    prompt: data.instruction,
    genre: newVersion.genre,
    mood: newVersion.mood,
    durationSec: newVersion.duration_sec,
    preserveLyrics: data.preserveLyrics,
    preserveVocals: data.preserveVocals,
    preserveInstrumental: data.preserveInstrumental,
    parentVersionId,
  });

  return res.status(201).json({ version: newVersion });
});

// Enlace público para escuchar y compartir como regalo digital (sin login)
tracksRouter.get('/share/:slug', async (req, res) => {
  const { slug } = req.params;
  const result = await pool.query(
    `SELECT t.id, t.title, t.gift_message, t.share_slug,
            v.mp3_url, v.wav_url, v.lyrics, v.genre, v.mood, v.duration_sec, v.status
     FROM tracks t
     LEFT JOIN track_versions v ON v.id = t.current_version_id
     WHERE t.share_slug = $1`,
    [slug]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ error: 'Canción no encontrada' });
  }

  return res.json(result.rows[0]);
});