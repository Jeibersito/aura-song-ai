import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '../../.env' });

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgresql://aimusic:aimusic_dev_pass@localhost:5432/aimusic_db',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('Error inesperado en el pool de PostgreSQL:', err);
});

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch (error) {
    console.error('No se pudo conectar a PostgreSQL:', error);
    return false;
  }
}