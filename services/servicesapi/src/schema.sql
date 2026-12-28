CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name VARCHAR(120) NOT NULL,
  credits_balance INT NOT NULL DEFAULT 10,
  plan VARCHAR(40) NOT NULL DEFAULT 'free',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(120) NOT NULL,
  is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
  share_slug VARCHAR(64) UNIQUE NOT NULL,
  gift_message TEXT,
  current_version_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS track_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id UUID NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  parent_version_id UUID REFERENCES track_versions(id) ON DELETE SET NULL,
  version_number INT NOT NULL,
  edit_instruction TEXT,
  provider VARCHAR(40) NOT NULL DEFAULT 'elevenlabs',
  lyrics TEXT,
  genre VARCHAR(60) NOT NULL,
  mood VARCHAR(80) NOT NULL,
  tempo_bpm INT,
  duration_sec INT NOT NULL DEFAULT 90,
  status VARCHAR(30) NOT NULL DEFAULT 'queued', -- queued | processing | ready | failed
  mp3_url TEXT,
  wav_url TEXT,
  stems JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount INT NOT NULL, -- negativo = consumo, positivo = recarga/reembolso
  reason VARCHAR(120) NOT NULL,
  reference_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tracks_user ON tracks(user_id);
CREATE INDEX IF NOT EXISTS idx_versions_track ON track_versions(track_id);
CREATE INDEX IF NOT EXISTS idx_versions_parent ON track_versions(parent_version_id);