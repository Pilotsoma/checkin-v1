import type { Exercise, ExerciseType } from './content-schema';

/**
 * Therapy mode: which exercises to suggest, and in what order.
 * Rule-based and deliberately simple, so the clinical team can reason about it.
 *
 *  1. Skip exercises whose heaviness range (minHeaviness–maxHeaviness)
 *     doesn't include how heavy it feels right now.
 *  2. Score what's left:
 *     +10 for every chosen situation the exercise lists
 *     +2  if the exercise is marked "any" (fits everything)
 *     When it feels heavy (4–5): +3 for breathing/grounding (body first), +2 if it's 2 min or less.
 *     When it feels light (1–2):  +2 for thinking/art/music (they need a bit of headspace).
 *  3. Sort by score, then shorter first, then title (so the order is stable).
 *  4. Show up to 5 that match at least one situation. If that's fewer than 3,
 *     top up with the best-scoring remaining exercises.
 */

export type MatchInput = { situations: string[]; heaviness: number };
export type Scored = { exercise: Exercise; score: number; matchedSituations: number };

const BODY_FIRST: ExerciseType[] = ['breathing', 'grounding'];
const HEADSPACE: ExerciseType[] = ['thinking', 'art', 'music'];

export const MIN_SUGGESTIONS = 3;
export const MAX_SUGGESTIONS = 5;

export function scoreExercise(exercise: Exercise, { situations, heaviness }: MatchInput): Scored | null {
  if (heaviness < exercise.minHeaviness || heaviness > exercise.maxHeaviness) return null;
  const matchedSituations = situations.filter((s) => exercise.situations.includes(s)).length;
  let score = matchedSituations * 10;
  if (exercise.situations.includes('any')) score += 2;
  if (heaviness >= 4) {
    if (BODY_FIRST.includes(exercise.type)) score += 3;
    if (exercise.durationMin <= 2) score += 2;
  }
  if (heaviness <= 2 && HEADSPACE.includes(exercise.type)) score += 2;
  return { exercise, score, matchedSituations };
}

function byScore(a: Scored, b: Scored) {
  return (
    b.score - a.score ||
    a.exercise.durationMin - b.exercise.durationMin ||
    a.exercise.title.localeCompare(b.exercise.title)
  );
}

export function matchExercises(exercises: Exercise[], input: MatchInput): Exercise[] {
  const scored = exercises
    .map((e) => scoreExercise(e, input))
    .filter((s): s is Scored => !!s)
    .sort(byScore);
  const matched = scored.filter((s) => s.matchedSituations > 0).slice(0, MAX_SUGGESTIONS);
  if (matched.length >= MIN_SUGGESTIONS) return matched.map((s) => s.exercise);
  const topUp = scored.filter((s) => !matched.includes(s)).slice(0, MIN_SUGGESTIONS - matched.length);
  return [...matched, ...topUp].map((s) => s.exercise);
}
