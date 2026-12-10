import type { z } from 'zod';

import crisisJson from '@content/safety/crisis-phrases.json';
import resourcesJson from '@content/safety/resources.json';
import situationsJson from '@content/situations.json';
import ventJson from '@content/vent/responses.json';

import {
  crisisFileSchema,
  exerciseSchema,
  resourcesFileSchema,
  situationsFileSchema,
  ventFileSchema,
  type CrisisFile,
  type Exercise,
  type ResourcesFile,
  type Situation,
  type VentResponse,
} from './content-schema';
import { audioFiles, exerciseFiles } from '@/lib/content-sources';

/**
 * Loads and validates everything in content/ once, at startup.
 * Problems are collected in `contentErrors` (shown in dev) instead of crashing.
 */

export const contentErrors: string[] = [];

function describe(file: string, error: z.ZodError) {
  return error.issues.map((i) => `${file} → ${i.path.length ? i.path.join('.') : '(top level)'}: ${i.message}`);
}

function load<S extends z.ZodType>(file: string, schema: S, data: unknown): z.infer<S> | null {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  contentErrors.push(...describe(file, result.error));
  return null;
}

// --- situations --------------------------------------------------------------
const situationsFile = load('content/situations.json', situationsFileSchema, situationsJson);
export const situations: Situation[] = situationsFile?.situations ?? [];
const situationIds = new Set(situations.map((s) => s.id));

// --- vent replies -------------------------------------------------------------
const ventFile = load('content/vent/responses.json', ventFileSchema, ventJson);
export const ventResponses: VentResponse[] = ventFile?.responses ?? [];
export const ventReview = { reviewStatus: ventFile?.reviewStatus ?? 'draft', reviewedBy: ventFile?.reviewedBy ?? null };

// --- safety -------------------------------------------------------------------
export const crisis: CrisisFile =
  load('content/safety/crisis-phrases.json', crisisFileSchema, crisisJson) ??
  // Fall back to the raw file so a typo never switches crisis detection off.
  (crisisJson as unknown as CrisisFile);

export const resources: ResourcesFile =
  load('content/safety/resources.json', resourcesFileSchema, resourcesJson) ??
  // Same idea: a schema typo must never hide the crisis numbers.
  (resourcesJson as unknown as ResourcesFile);

// --- exercises ----------------------------------------------------------------
const allExercises: Exercise[] = [];
for (const { file, data } of exerciseFiles) {
  const ex = load(file, exerciseSchema, data);
  if (ex) allExercises.push(ex);
}

// --- cross-file checks --------------------------------------------------------
function dupes(ids: string[]) {
  return ids.filter((x, i) => ids.indexOf(x) !== i);
}
for (const d of dupes(situations.map((s) => s.id)))
  contentErrors.push(`content/situations.json: id "${d}" is used twice`);
for (const d of dupes(ventResponses.map((r) => r.id)))
  contentErrors.push(`content/vent/responses.json: id "${d}" is used twice`);
for (const d of dupes(allExercises.map((e) => e.id))) contentErrors.push(`content/exercises: id "${d}" is used twice`);

for (const r of ventResponses) {
  for (const tag of r.tags) {
    if (!situationIds.has(tag))
      contentErrors.push(`content/vent/responses.json → ${r.id}: tag "${tag}" isn't a situation id in situations.json`);
  }
}
for (const ex of allExercises) {
  for (const s of ex.situations) {
    if (s !== 'any' && !situationIds.has(s))
      contentErrors.push(`content/exercises/${ex.id}.json: situation "${s}" isn't in situations.json`);
  }
}
for (const p of crisis.patterns ?? []) {
  try {
    new RegExp(p);
  } catch {
    contentErrors.push(
      `content/safety/crisis-phrases.json: pattern ${JSON.stringify(p)} isn't a valid regular expression`,
    );
  }
}

/** Exercises the app may show. Stubs (`hiddenInProduction`) only appear in dev builds. */
export const exercises: Exercise[] = allExercises.filter((e) => __DEV__ || !e.hiddenInProduction);
export const exercisesById = new Map(exercises.map((e) => [e.id, e]));

/** Recorded voice files that actually exist in assets/audio. */
export { audioFiles };

/** Everyone credited in `reviewedBy` across content files, for the About screen. */
export function reviewers(): string[] {
  const names = [
    ...situations.map((s) => s.reviewedBy),
    ...allExercises.map((e) => e.reviewedBy),
    ventFile?.reviewedBy,
    crisis.reviewedBy,
    resources.reviewedBy,
  ].filter((n): n is string => !!n);
  return [...new Set(names)].sort();
}

export const situationLabel = (id: string) => situations.find((s) => s.id === id)?.label ?? id;
