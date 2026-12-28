'use client';

import { useState } from 'react';
import { Sparkles, Gift, Music } from 'lucide-react';
import type { CreateTrackInput } from '@aimusic/shared';

interface StudioFormProps {
  onCreated: (data: { track: { id: string; title: string; share_slug: string }; version: { id: string; version_number: number; status: string } }) => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export function StudioForm({ onCreated }: StudioFormProps) {
  const [title, setTitle] = useState('Carta en melodía');
  const [mode, setMode] = useState<CreateTrackInput['mode']>('emotion');
  const [currentMood, setCurrentMood] = useState('Melancólico');
  const [targetMood, setTargetMood] = useState('Esperanzador');
  const [genre, setGenre] = useState('Indie Pop Acústico');
  const [occasion, setOccasion] = useState<NonNullable<CreateTrackInput['occasion']>>('gift');
  const [recipientName, setRecipientName] = useState('');
  const [ideaOrStory, setIdeaOrStory] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload: CreateTrackInput = {
        title,
        mode,
        currentMood,
        targetMood,
        intensity: 7,
        genre,
        language: 'es',
        durationSec: 90,
        generateLyricsWithAi: true,
        voiceCloneConsent: false,
        occasion: mode === 'occasion' ? occasion : undefined,
        recipientName: recipientName || undefined,
        ideaOrStory: ideaOrStory || undefined,
      };

      const res = await fetch(`${API_URL}/api/tracks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Demo local; reemplazar por token JWT real al activar auth
          'x-user-id': '00000000-0000-0000-0000-000000000001',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo crear la canción');
      }
      onCreated(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6">
      <div className="flex items-center gap-2 text-lg font-semibold">
        <Sparkles className="h-5 w-5 text-violet-400" />
        <span>Crear canción personalizada</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs text-zinc-400">Título</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-zinc-400">Modo de creación</label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as CreateTrackInput['mode'])}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          >
            <option value="emotion">Basada en emociones</option>
            <option value="occasion">Ocasión especial / regalo</option>
            <option value="idea">Idea, historia o poema</option>
            <option value="instrumental">Instrumental</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs text-zinc-400">Cómo te sientes hoy</label>
          <input
            value={currentMood}
            onChange={(e) => setCurrentMood(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-zinc-400">Emoción que buscas</label>
          <input
            value={targetMood}
            onChange={(e) => setTargetMood(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-zinc-400">Género / estilo</label>
          <input
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
          />
        </div>
      </div>

      {mode === 'occasion' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-zinc-400">Ocasión</label>
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value as NonNullable<CreateTrackInput['occasion']>)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            >
              <option value="birthday">Cumpleaños</option>
              <option value="anniversary">Aniversario</option>
              <option value="wedding">Boda</option>
              <option value="christmas">Navidad</option>
              <option value="new_year">Año Nuevo</option>
              <option value="friendship">Amistad</option>
              <option value="gift">Regalo digital</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-400">Nombre del destinatario</label>
            <input
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Ej. Sofía"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            />
          </div>
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs text-zinc-400">Historia, dedicatoria o recuerdos</label>
        <textarea
          rows={3}
          value={ideaOrStory}
          onChange={(e) => setIdeaOrStory(e.target.value)}
          placeholder="Cuéntame un recuerdo, frase o mensaje que quieras escuchar en la canción..."
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
        />
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
      >
        {mode === 'occasion' ? <Gift className="h-4 w-4" /> : <Music className="h-4 w-4" />}
        {loading ? 'Encolando canción...' : 'Generar canción'}
      </button>
    </form>
  );
}