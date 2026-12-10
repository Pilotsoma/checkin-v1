import type { BreathPhase, BreathStep } from '@/lib/content-schema';

export type TimelinePhase = BreathPhase & {
  /** 0-based cycle number */
  cycle: number;
  /** position of this phase inside its cycle */
  slot: number;
  /** how full the lungs are at the END of this phase: 0 empty → 1 full */
  level: number;
};

/**
 * How full the lungs are after each phase of one cycle.
 * "in" fills, "out" empties, "hold"/"rest" keep the level. Back-to-back "in"
 * phases (like a double-inhale sigh) share the fill by their length.
 */
export function phaseLevels(phases: BreathPhase[]): number[] {
  const levels: number[] = [];
  let level = 0;
  for (let i = 0; i < phases.length; i++) {
    const p = phases[i]!;
    if (p.kind === 'in') {
      let runEnd = i;
      while (phases[runEnd + 1]?.kind === 'in') runEnd++;
      let runStart = i;
      while (phases[runStart - 1]?.kind === 'in') runStart--;
      const run = phases.slice(runStart, runEnd + 1);
      const total = run.reduce((s, x) => s + x.seconds, 0);
      const upToHere = run.slice(0, i - runStart + 1).reduce((s, x) => s + x.seconds, 0);
      level = upToHere / total;
    } else if (p.kind === 'out') {
      level = 0;
    }
    levels.push(level);
  }
  return levels;
}

export function buildTimeline(step: Pick<BreathStep, 'phases' | 'cycles'>): TimelinePhase[] {
  const levels = phaseLevels(step.phases);
  return Array.from({ length: step.cycles }, (_, cycle) =>
    step.phases.map((p, slot) => ({ ...p, cycle, slot, level: levels[slot]! })),
  ).flat();
}

export const totalSeconds = (step: Pick<BreathStep, 'phases' | 'cycles'>) =>
  step.phases.reduce((s, p) => s + p.seconds, 0) * step.cycles;
