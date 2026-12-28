import type { MusicProviderId } from '@aimusic/shared';

export interface GenerateMusicParams {
  prompt: string;
  lyrics?: string;
  genre: string;
  mood: string;
  durationSec: number;
  parentAudioUrl?: string;
  preserveVocals?: boolean;
  preserveInstrumental?: boolean;
}

export interface GenerateMusicResult {
  provider: MusicProviderId;
  mp3Url: string;
  wavUrl?: string;
  stems?: {
    vocals?: string;
    instrumental?: string;
    drums?: string;
    bass?: string;
  };
}

export interface MusicProviderAdapter {
  id: MusicProviderId;
  generate(params: GenerateMusicParams): Promise<GenerateMusicResult>;
}

class ElevenLabsMusicAdapter implements MusicProviderAdapter {
  id: MusicProviderId = 'elevenlabs';

  async generate(params: GenerateMusicParams): Promise<GenerateMusicResult> {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      // Modo simulación local si aún no hay API key configurada
      return {
        provider: this.id,
        mp3Url: 'https://example.com/demo-track.mp3',
        wavUrl: 'https://example.com/demo-track.wav',
      };
    }

    // Aquí se integra la llamada real a ElevenLabs Music API
    // usando params.prompt, params.genre, params.mood y params.durationSec
    throw new Error('Integración real de ElevenLabs pendiente de configurar con tu clave y plan.');
  }
}

export function getMusicProvider(
  preferred?: MusicProviderId
): MusicProviderAdapter {
  const selected =
    preferred ||
    (process.env.DEFAULT_MUSIC_PROVIDER as MusicProviderId) ||
    'elevenlabs';

  switch (selected) {
    case 'elevenlabs':
    default:
      return new ElevenLabsMusicAdapter();
  }
}