export type MusicProviderId = 'elevenlabs' | 'suno' | 'local_stem';

export type OccasionType =
  | 'birthday'
  | 'anniversary'
  | 'wedding'
  | 'christmas'
  | 'new_year'
  | 'friendship'
  | 'gift'
  | 'custom';

export type AudioFormat = 'mp3' | 'wav';

export interface EmotionBrief {
  currentMood: string;
  targetMood: string;
  intensity: number; // 1 a 10
}

export interface OccasionContext {
  occasion: OccasionType;
  recipientName?: string;
  dedication?: string;
  memories?: string[];
}

export interface Track {
  id: string;
  userId: string;
  title: string;
  isFavorite: boolean;
  shareSlug: string;
  giftMessage?: string;
  currentVersionId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrackVersion {
  id: string;
  trackId: string;
  parentVersionId: string | null; // null = versión raíz; permite DAG / historial A-B
  versionNumber: number;
  editInstruction?: string;
  provider: MusicProviderId;
  lyrics?: string;
  genre: string;
  mood: string;
  tempoBpm?: number;
  durationSec: number;
  mp3Url?: string;
  wavUrl?: string;
  stems?: {
    vocals?: string;
    instrumental?: string;
    drums?: string;
    bass?: string;
  };
  createdAt: string;
}