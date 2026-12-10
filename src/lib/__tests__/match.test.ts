import { exercises } from '../content';
import type { Exercise } from '../content-schema';
import { matchExercises, scoreExercise } from '../match';

const ex = (over: Partial<Exercise> & { id: string }): Exercise => ({
  title: over.id,
  summary: 'x',
  type: 'breathing',
  durationMin: 2,
  situations: ['anxious'],
  minHeaviness: 1,
  maxHeaviness: 5,
  hiddenInProduction: false,
  steps: [{ type: 'text', body: 'x' }],
  reviewStatus: 'draft',
  reviewedBy: null,
  sources: [],
  ...over,
});

describe('scoreExercise', () => {
  test('skips exercises outside the heaviness range', () => {
    expect(scoreExercise(ex({ id: 'a', minHeaviness: 3 }), { situations: ['anxious'], heaviness: 2 })).toBeNull();
    expect(scoreExercise(ex({ id: 'a', maxHeaviness: 3 }), { situations: ['anxious'], heaviness: 4 })).toBeNull();
  });

  test('+10 per matching situation', () => {
    const e = ex({ id: 'a', situations: ['anxious', 'cant-sleep'] });
    expect(scoreExercise(e, { situations: ['anxious'], heaviness: 3 })!.score).toBe(10);
    expect(scoreExercise(e, { situations: ['anxious', 'cant-sleep'], heaviness: 3 })!.score).toBe(20);
  });

  test('heavy moments favor short, body-first exercises', () => {
    const breath = ex({ id: 'b', type: 'breathing', durationMin: 1 });
    const think = ex({ id: 't', type: 'thinking', durationMin: 5 });
    const input = { situations: ['anxious'], heaviness: 5 };
    expect(scoreExercise(breath, input)!.score).toBeGreaterThan(scoreExercise(think, input)!.score);
  });

  test('light moments give thinking/art/music a nudge', () => {
    const think = ex({ id: 't', type: 'thinking' });
    expect(scoreExercise(think, { situations: ['anxious'], heaviness: 1 })!.score).toBe(12);
  });
});

describe('matchExercises', () => {
  const pool = [
    ex({ id: 'both', situations: ['anxious', 'cant-sleep'], durationMin: 3 }),
    ex({ id: 'anx-long', situations: ['anxious'], durationMin: 5 }),
    ex({ id: 'anx-short', situations: ['anxious'], durationMin: 1 }),
    ex({ id: 'sleep', situations: ['cant-sleep'] }),
    ex({ id: 'angry', situations: ['angry'] }),
    ex({ id: 'any', situations: ['any'], durationMin: 1 }),
    ex({ id: 'heavy-only', situations: ['anxious'], minHeaviness: 4 }),
  ];

  test('more matching situations rank first, then shorter', () => {
    const ids = matchExercises(pool, { situations: ['anxious', 'cant-sleep'], heaviness: 3 }).map((e) => e.id);
    expect(ids[0]).toBe('both');
    expect(ids.indexOf('anx-short')).toBeLessThan(ids.indexOf('anx-long'));
  });

  test('returns at most 5', () => {
    const many = Array.from({ length: 9 }, (_, i) => ex({ id: `e${i}` }));
    expect(matchExercises(many, { situations: ['anxious'], heaviness: 3 })).toHaveLength(5);
  });

  test('tops up to 3 with the best general options', () => {
    const ids = matchExercises(pool, { situations: ['angry'], heaviness: 3 }).map((e) => e.id);
    expect(ids).toHaveLength(3);
    expect(ids[0]).toBe('angry');
    expect(ids[1]).toBe('any'); // "any" beats unrelated exercises
  });

  test('respects heaviness ranges', () => {
    expect(matchExercises(pool, { situations: ['anxious'], heaviness: 2 }).map((e) => e.id)).not.toContain(
      'heavy-only',
    );
    expect(matchExercises(pool, { situations: ['anxious'], heaviness: 4 }).map((e) => e.id)).toContain('heavy-only');
  });

  test('is deterministic', () => {
    const input = { situations: ['anxious'], heaviness: 3 };
    expect(matchExercises(pool, input)).toEqual(matchExercises(pool, input));
  });
});

describe('with the shipped content', () => {
  const prod = exercises.filter((e) => !e.hiddenInProduction);

  test('feeling anxious suggests the three core v1 exercises', () => {
    const ids = matchExercises(prod, { situations: ['anxious'], heaviness: 3 }).map((e) => e.id);
    expect(ids).toEqual(expect.arrayContaining(['box-breathing', 'slow-exhale', 'grounding-54321']));
  });

  test.each([1, 2, 3, 4, 5])('every situation gets 3 to 5 suggestions at heaviness %i', (heaviness) => {
    for (const s of [
      'school-stress',
      'friends',
      'family',
      'anxious',
      'down',
      'angry',
      'cant-sleep',
      'lonely',
      'something-else',
    ]) {
      const n = matchExercises(prod, { situations: [s], heaviness }).length;
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(5);
    }
  });

  test('stubs never show in production', () => {
    const ids = matchExercises(prod, { situations: ['down', 'school-stress'], heaviness: 1 }).map((e) => e.id);
    expect(ids.some((id) => id.startsWith('music-') || id.startsWith('art-') || id.startsWith('thinking-'))).toBe(
      false,
    );
  });
});
