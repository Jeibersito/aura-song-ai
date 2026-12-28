export interface TrackItem {
  id: string;
  title?: string;
  prompt?: string;
  genre?: string;
  bpm?: number;
  durationSec?: number;
  status?: string;
  audioUrl?: string;
  createdAt?: string;
}

export interface CreateTrackPayload {
  prompt: string;
  genre: string;
  mood: string;
  bpm: number;
  durationSec: number;
  title?: string;
}

export async function apiFetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  const text = await res.text();
  let data: unknown = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(
      res.ok
        ? "El servidor respondiÃ³ en un formato inesperado (no JSON)."
        : `Error del servidor (${res.status}). Verifica API_URL, DATABASE_URL y REDIS_URL en Vercel.`
    );
  }

  if (!res.ok) {
    const serverMessage =
      typeof data === "object" && data !== null && "error" in data
        ? String((data as { error: unknown }).error)
        : `Error HTTP ${res.status}`;
    throw new Error(serverMessage);
  }

  return data as T;
}

export async function listTracks(): Promise<TrackItem[]> {
  const data = await apiFetchJson<TrackItem[] | { tracks?: TrackItem[]; data?: TrackItem[] }>(
    "/api/proxy?path=/api/tracks"
  );
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.tracks)) return data.tracks;
  if (data && Array.isArray(data.data)) return data.data;
  return [];
}

export async function createTrack(payload: CreateTrackPayload): Promise<TrackItem> {
  return apiFetchJson<TrackItem>("/api/proxy?path=/api/tracks", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const baseUrl = (process.env.API_URL ?? "").replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const targetUrl = baseUrl ? `${baseUrl}${cleanPath}` : cleanPath;

  const res = await fetch(targetUrl, {
    ...init,
    cache: "no-store",
  });

  const text = await res.text();
  if (!res.ok) {
    throw new Error(text || `Error HTTP ${res.status}`);
  }

  return (text ? JSON.parse(text) : null) as T;
}