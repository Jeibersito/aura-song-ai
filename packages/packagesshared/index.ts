import { z } from 'zod';

export * from './types';

export const createTrackSchema = z.object({
  title: z.string().min(2).max(120),
  mode: z.enum(['emotion', 'occasion', 'idea', 'instrumental']),
  currentMood: z.string().min(2).max(80),
  targetMood: z.string().min(2).max(80),
  intensity: z.number().int().min(1).max(10).default(7),
  ideaOrStory: z.string().max(4000).optional(),
  lyrics: z.string().max(5000).optional(),
  generateLyricsWithAi: z.boolean().default(true),
  genre: z.string().min(2).max(60),
  vocalType: z.string().max(60).optional(),
  language: z.string().min(2).max(20).default('es'),
  durationSec: z.number().int().min(15).max(300).default(90),
  occasion: z
    .enum([
      'birthday',
      'anniversary',
      'wedding',
      'christmas',
      'new_year',
      'friendship',
      'gift',
      'custom',
    ])
    .optional(),
  recipientName: z.string().max(100).optional(),
  dedication: z.string().max(500).optional(),
  voiceCloneConsent: z.boolean().default(false),
});

export const editTrackVersionSchema = z.object({
  instruction: z.string().min(3).max(1000),
  preserveLyrics: z.boolean().default(true),
  preserveVocals: z.boolean().default(false),
  preserveInstrumental: z.boolean().default(false),
  targetGenre: z.string().max(60).optional(),
  targetTempoBpm: z.number().int().min(50).max(220).optional(),
});

export type CreateTrackInput = z.infer<typeof createTrackSchema>;
export type EditTrackVersionInput = z.infer<typeof editTrackVersionSchema>;