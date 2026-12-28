"use client";

import { useCallback, useEffect, useState } from "react";
import { createTrack, listTracks, type TrackItem } from "@/lib/api";

const PROMPT_PRESETS = [
  "Beat lo-fi nostálgico con piano suave, lluvia sutil y bajo cálido",
  "Reggaetón futurista oscuro con sintetizadores brillantes y 808 profundo",
  "Synthwave nocturno estilo años 80 para manejar por la ciudad",
  "Afrobeats alegre con percusión orgánica y guitarra eléctrica limpia",
];

function getStatusClass(status?: string) {
  const s = (status ?? "queued").toLowerCase();
  if (s === "done" || s === "completed" || s === "ready") return "status-pill status-done";
  if (s === "error" || s === "failed") return "status-pill status-error";
  return "status-pill status-queued";
}

export default function StudioForm() {
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [genre, setGenre] = useState("Electronic");
  const [mood, setMood] = useState("Energético");
  const [bpm, setBpm] = useState(120);
  const [durationSec, setDurationSec] = useState(30);

  const [submitting, setSubmitting] = useState(false);
  const [loadingList, setLoadingList] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [tracks, setTracks] = useState<TrackItem[]>([]);

  const loadTracks = useCallback(async () => {
    setLoadingList(true);
    setError(null);
    try {
      const items = await listTracks();
      setTracks(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron cargar las pistas.");
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadTracks();
  }, [loadTracks]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) {
      setError("Escribe una descripción de la pista que quieres generar.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const created = await createTrack({
        title: title.trim() || undefined,
        prompt: prompt.trim(),
        genre,
        mood,
        bpm: Number(bpm) || 120,
        durationSec: Number(durationSec) || 30,
      });
      setSuccess("Pista enviada a la cola de generación.");
      setTitle("");
      setPrompt("");
      setTracks((prev) => [created, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la pista.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid-studio">
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Nueva pista</h2>
            <p className="panel-caption">Describe el estilo, instrumentos y vibra</p>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-ok">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="track-title">Título (opcional)</label>
            <input
              id="track-title"
              className="input"
              placeholder="Ej: Noche en Caracas"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="track-prompt">Prompt musical</label>
            <textarea
              id="track-prompt"
              className="textarea"
              placeholder="Ej: Trap melódico con guitarras ambientales, hi-hats rápidos y bajo profundo..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            <div className="chips">
              {PROMPT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className="chip"
                  onClick={() => setPrompt(preset)}
                >
                  {preset.slice(0, 28)}…
                </button>
              ))}
            </div>
          </div>

          <div className="row-2">
            <div className="field">
              <label htmlFor="track-genre">Género</label>
              <select
                id="track-genre"
                className="select"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
              >
                <option value="Electronic">Electronic</option>
                <option value="Lo-Fi">Lo-Fi</option>
                <option value="Hip-Hop / Trap">Hip-Hop / Trap</option>
                <option value="Reggaetón">Reggaetón</option>
                <option value="Pop">Pop</option>
                <option value="Synthwave">Synthwave</option>
                <option value="Afrobeats">Afrobeats</option>
                <option value="Ambient">Ambient</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="track-mood">Estado / Vibra</label>
              <select
                id="track-mood"
                className="select"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
              >
                <option value="Energético">Energético</option>
                <option value="Nostálgico">Nostálgico</option>
                <option value="Oscuro">Oscuro</option>
                <option value="Relajado">Relajado</option>
                <option value="Épico">Épico</option>
                <option value="Romántico">Romántico</option>
              </select>
            </div>
          </div>

          <div className="row-2">
            <div className="field">
              <label htmlFor="track-bpm">BPM</label>
              <input
                id="track-bpm"
                className="input"
                type="number"
                min={60}
                max={200}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
              />
            </div>

            <div className="field">
              <label htmlFor="track-duration">Duración (segundos)</label>
              <input
                id="track-duration"
                className="input"
                type="number"
                min={10}
                max={240}
                value={durationSec}
                onChange={(e) => setDurationSec(Number(e.target.value))}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? "Generando pista…" : "Generar pista"}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Biblioteca reciente</h2>
            <p className="panel-caption">
              {loadingList ? "Actualizando…" : `${tracks.length} pista(s) en tu estudio`}
            </p>
          </div>
          <button type="button" className="btn-ghost" onClick={loadTracks}>
            Recargar
          </button>
        </div>

        {loadingList ? (
          <div className="empty-state">Cargando pistas desde el servidor…</div>
        ) : tracks.length === 0 ? (
          <div className="empty-state">
            Todavía no hay pistas generadas. Crea tu primera mezcla en el panel izquierdo.
          </div>
        ) : (
          <div className="track-list">
            {tracks.map((track) => (
              <article key={track.id} className="track-card">
                <div className="track-top">
                  <h3 className="track-title">
                    {track.title || track.prompt?.slice(0, 42) || "Pista sin título"}
                  </h3>
                  <span className={getStatusClass(track.status)}>
                    {track.status || "queued"}
                  </span>
                </div>
                <p className="track-meta">
                  {[
                    track.genre,
                    track.bpm ? `${track.bpm} BPM` : null,
                    track.durationSec ? `${track.durationSec}s` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ") || track.id}
                </p>
                {track.audioUrl && (
                  <audio className="audio-player" controls src={track.audioUrl} />
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}