import { z } from 'zod';

/**
 * Schemas for everything in content/. If a JSON file doesn't match, the app
 * shows a readable dev error (see src/components/ContentErrors.tsx) and keeps
 * running with the valid parts. `npm test` also checks every file.
 */

const id = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'ids are lowercase words joined by dashes, like "box-breathing"');

const review = {
  reviewStatus: z.enum(['draft', 'reviewed']),
  reviewedBy: z.string().min(1).nullable(),
};

export const situationSchema = z.object({
  id,
  label: z.string().min(1),
  description: z.string().min(1),
  ...review,
});

export const situationsFileSchema = z.object({
  _help: z.string().optional(),
  situations: z.array(situationSchema).min(1),
});

export const ventTones = ['acknowledge', 'validate', 'stay-with-you', 'invite-more'] as const;
export const ventResponseSchema = z.object({
  id,
  text: z.string().min(1),
  tone: z.enum(ventTones),
  tags: z.array(id).default([]),
});

export const ventFileSchema = z.object({
  _help: z.string().optional(),
  ...review,
  responses: z.array(ventResponseSchema).min(1),
});

const audioRef = z.string().regex(/\.(mp3|m4a|aac|wav)$/, 'audio files must end in .mp3, .m4a, .aac or .wav');

export const breathPhaseSchema = z.object({
  kind: z.enum(['in', 'hold', 'out', 'rest']),
  seconds: z.number().positive().max(20),
  /** optional on-screen words instead of the default ("breathe in", "hold"...) */
  label: z.string().optional(),
});

export const stepSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('breath'),
    /** which shape guides the breath: a dot around a square, or the heart */
    visual: z.enum(['box', 'heart']),
    title: z.string().optional(),
    phases: z.array(breathPhaseSchema).min(2),
    cycles: z.number().int().min(1).max(60),
    /** optional recordings for each phase, e.g. { "in": "box/in.m4a" } */
    phaseAudio: z.partialRecord(z.enum(['in', 'hold', 'out', 'rest']), audioRef).optional(),
  }),
  z.object({
    type: z.literal('text'),
    title: z.string().optional(),
    body: z.string().min(1),
    audio: audioRef.optional(),
  }),
  z.object({
    type: z.literal('prompt'),
    title: z.string().min(1),
    body: z.string().optional(),
    /** shows this many tap-to-count dots */
    count: z.number().int().min(1).max(10).optional(),
    audio: audioRef.optional(),
  }),
  z.object({
    type: z.literal('timer'),
    title: z.string().optional(),
    body: z.string().min(1),
    seconds: z.number().int().min(3).max(600),
    audio: audioRef.optional(),
  }),
  z.object({
    type: z.literal('audio'),
    title: z.string().optional(),
    /** shown on screen while it plays, and instead of it if the file isn't there yet */
    body: z.string().min(1),
    file: audioRef,
  }),
]);

export const exerciseTypes = ['breathing', 'grounding', 'music', 'art', 'thinking'] as const;

export const exerciseSchema = z
  .object({
    _help: z.string().optional(),
    id,
    title: z.string().min(1),
    /** one plain line shown under the title */
    summary: z.string().min(1),
    type: z.enum(exerciseTypes),
    /** small optional tag like "CBT" or "DBT" */
    approach: z.string().max(12).optional(),
    durationMin: z.number().positive().max(60),
    situations: z.array(z.union([id, z.literal('any')])).min(1),
    minHeaviness: z.number().int().min(1).max(5),
    maxHeaviness: z.number().int().min(1).max(5),
    /** placeholders waiting on professional input: shown only in development */
    hiddenInProduction: z.boolean().default(false),
    steps: z.array(stepSchema).min(1),
    ...review,
    sources: z.array(z.string()).default([]),
  })
  .refine((e) => e.minHeaviness <= e.maxHeaviness, {
    message: 'minHeaviness must be less than or equal to maxHeaviness',
    path: ['minHeaviness'],
  });

export const crisisFileSchema = z.object({
  _warning: z.string().optional(),
  _help: z.string().optional(),
  ...review,
  phrases: z.array(z.string().min(2)).min(1),
  patterns: z.array(z.string()).default([]),
});

export const resourceActionSchema = z.object({
  kind: z.enum(['call', 'text']),
  label: z.string().min(1),
  number: z.string().regex(/^[0-9+]+$/, 'numbers are digits only, like "988"'),
  body: z.string().optional(),
});

export const resourcesFileSchema = z.object({
  _help: z.string().optional(),
  region: z.string(),
  ...review,
  lines: z
    .array(
      z.object({
        id,
        name: z.string().min(1),
        description: z.string().min(1),
        actions: z.array(resourceActionSchema).min(1),
      }),
    )
    .min(1),
});

export type Situation = z.infer<typeof situationSchema>;
export type VentTone = (typeof ventTones)[number];
export type VentResponse = z.infer<typeof ventResponseSchema>;
export type BreathPhase = z.infer<typeof breathPhaseSchema>;
export type Step = z.infer<typeof stepSchema>;
export type BreathStep = Extract<Step, { type: 'breath' }>;
export type ExerciseType = (typeof exerciseTypes)[number];
export type Exercise = z.infer<typeof exerciseSchema>;
export type CrisisFile = z.infer<typeof crisisFileSchema>;
export type ResourceAction = z.infer<typeof resourceActionSchema>;
export type ResourcesFile = z.infer<typeof resourcesFileSchema>;
export type CrisisLine = ResourcesFile['lines'][number];
