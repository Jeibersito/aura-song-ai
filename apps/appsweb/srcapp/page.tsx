'use client';

import { useState } from 'react';
import { History, Share2, SlidersHorizontal } from 'lucide-react';
import { StudioForm } from '@/components/StudioForm';

interface TrackState {
  track: { id: string; title: string; share_slug: string };
  version: { id: string; version_number: number; status: string };
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function HomePage() {
  const [current, setCurrent] = useState<TrackState | null>(null);
  const [versions, setVersions] = useState<Array<{ id: string; version_number: number; instruction: string; status: string }>>([]);
  const [instruction, setInstruction] = useState('Haz el estribillo más emotivo manteniendo la letra');
  const [preserveLyrics, setPreserveLyrics] = useState(true);
  const [editing, setEditing] = useState(false);

  function handleCreated(data: TrackState) {
    setCurrent(data);
    setVersions([{
      id: data.version.id,
      version_number: data.version.version_number,
      instruction: 'Versión inicial',
      status: data.version.status,
    }]);
  }

  async function handleEditVersion(e: React.FormEvent) {
    e.preventDefault();
    if (!current) return;
    setEditing(true);

    try {
      const res = await fetch(
        `${API_URL}/api/tracks/${current.track.id}/versions/${current.version.id}/edit`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-id': '00000000-0000-0000-0000-000000000001',
          },
          body: JSON.stringify({
            instruction,
            preserveLyrics,
            preserveVocals: false,
            preserveInstrumental: false,
          }),
        }
      );
      const data = await res.json();
      if (res.ok && data.version) {
        const nextVer = {
          id: data.version.id,
          version_number: data.version.version_number,
          instruction,
          status: data.version.status,
        };
        setCurrent({ ...current, version: nextVer });
        setVersions((prev) => [nextVer, ...prev]);
      }
    } finally {
      setEditing(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <header className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">AuraSong AI</h1>
        <p className="text-sm text-zinc-400">
          Transforma emociones, historias y regalos en canciones editables por versiones.
        </p>
      </header>

      <StudioForm onCreated={handleCreated} />

      {current && (
        <section className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">{current.track.title}</h2>
              <p className="text-xs text-zinc-400">
                Versión activa: v{current.version.version_number} · Estado: {current.version.status}
              </p>
            </div>
            <a
              href={`${API_URL}/api/tracks/share/${current.track.share_slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs hover:bg-zinc-800"
            >
              <Share2 className="h-4 w-4 text-emerald-400" />
              Enlace de regalo (JSON API)
            </a>
          </div>

          <form onSubmit={handleEditVersion} className="space-y-3 border-t border-zinc-800 pt-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <SlidersHorizontal className="h-4 w-4 text-violet-400" />
              <span>Edición inteligente (crea una rama sin perder las anteriores)</span>
            </div>
            <input
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={preserveLyrics}
                onChange={(e) => setPreserveLyrics(e.target.checked)}
              />
              Conservar la letra al generar la nueva versión
            </label>
            <button
              type="submit"
              disabled={editing}
              className="rounded-xl bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-white disabled:opacity-50"
            >
              {editing ? 'Guardando rama...' : 'Generar nueva versión'}
            </button>
          </form>

          <div className="space-y-2 border-t border-zinc-800 pt-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <History className="h-4 w-4 text-amber-400" />
              <span>Historial de versiones (DAG)</span>
            </div>
            <ul className="space-y-2">
              {versions.map((v) => (
                <li
                  key={v.id}
                  className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs"
                >
                  <span>
                    <strong>v{v.version_number}</strong> — {v.instruction}
                  </span>
                  <span className="text-zinc-400">{v.status}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}