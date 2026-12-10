import { exercisesById } from '@/lib/content';
import type { BreathStep } from '@/lib/content-schema';
import { buildTimeline, phaseLevels, totalSeconds } from '../breath';

test('box breathing: in fills, hold keeps, out empties', () => {
  expect(
    phaseLevels([
      { kind: 'in', seconds: 4 },
      { kind: 'hold', seconds: 4 },
      { kind: 'out', seconds: 4 },
      { kind: 'hold', seconds: 4 },
    ]),
  ).toEqual([1, 1, 0, 0]);
});

test('a double inhale shares the fill by length', () => {
  const levels = phaseLevels([
    { kind: 'in', seconds: 3 },
    { kind: 'in', seconds: 1 },
    { kind: 'out', seconds: 6 },
  ]);
  expect(levels[0]).toBeCloseTo(0.75);
  expect(levels[1]).toBe(1);
  expect(levels[2]).toBe(0);
});

test('timeline repeats the pattern for every cycle', () => {
  const tl = buildTimeline({
    phases: [
      { kind: 'in', seconds: 4 },
      { kind: 'out', seconds: 6 },
    ],
    cycles: 3,
  });
  expect(tl).toHaveLength(6);
  expect(tl.map((p) => p.cycle)).toEqual([0, 0, 1, 1, 2, 2]);
  expect(tl.map((p) => p.slot)).toEqual([0, 1, 0, 1, 0, 1]);
});

test('box breathing runs about two minutes', () => {
  const step = exercisesById.get('box-breathing')!.steps.find((s) => s.type === 'breath') as BreathStep;
  expect(step.phases.map((p) => [p.kind, p.seconds])).toEqual([
    ['in', 4],
    ['hold', 4],
    ['out', 4],
    ['hold', 4],
  ]);
  expect(totalSeconds(step)).toBeGreaterThanOrEqual(100);
  expect(totalSeconds(step)).toBeLessThanOrEqual(130);
});

test('slow exhale is in 4, out 6', () => {
  const step = exercisesById.get('slow-exhale')!.steps.find((s) => s.type === 'breath') as BreathStep;
  expect(step.phases).toEqual([
    { kind: 'in', seconds: 4 },
    { kind: 'out', seconds: 6 },
  ]);
  expect(step.visual).toBe('heart');
});
