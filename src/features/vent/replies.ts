import type { VentResponse, VentTone } from '@/lib/content-schema';

/**
 * Picks the next vent reply. Rules, in order:
 *  1. Never repeat a reply within a session.
 *  2. Rotate tones so it doesn't feel scripted: the first reply acknowledges,
 *     then each reply moves to a tone that naturally follows the last one
 *     (see NEXT_TONES), never the same tone twice in a row.
 *  3. A very short message ("idk", "ugh") gets an invitation to say more,
 *     when that tone is allowed next.
 *  4. Replies tagged with one of the chosen situations are 3× as likely as
 *     general replies; replies tagged for *other* situations are skipped.
 * Pure function: pass `rng` for deterministic tests.
 */

export type ReplyState = { used: string[]; lastTone: VentTone | null };
export const initialReplyState: ReplyState = { used: [], lastTone: null };

export const NEXT_TONES: Record<VentTone | 'start', VentTone[]> = {
  start: ['acknowledge'],
  acknowledge: ['invite-more', 'validate'],
  validate: ['stay-with-you', 'invite-more'],
  'stay-with-you': ['acknowledge', 'validate'],
  'invite-more': ['acknowledge', 'validate', 'stay-with-you'],
};

const ALL_TONES: VentTone[] = ['acknowledge', 'validate', 'stay-with-you', 'invite-more'];

type Options = { situations?: string[]; message?: string; rng?: () => number };

function shuffle<T>(items: T[], rng: () => number) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function weightedPick(items: VentResponse[], situations: string[], rng: () => number) {
  const weighted = items
    .map((r) => {
      if (r.tags.length === 0) return { r, w: 1 };
      return { r, w: r.tags.some((t) => situations.includes(t)) ? 3 : 0 };
    })
    .filter((x) => x.w > 0);
  if (weighted.length === 0) return undefined;
  const total = weighted.reduce((sum, x) => sum + x.w, 0);
  let roll = rng() * total;
  for (const x of weighted) {
    roll -= x.w;
    if (roll < 0) return x.r;
  }
  return weighted[weighted.length - 1]!.r;
}

export function pickReply(
  pool: VentResponse[],
  state: ReplyState,
  { situations = [], message = '', rng = Math.random }: Options = {},
): { reply: VentResponse; state: ReplyState } {
  let used = new Set(state.used);
  // A very long session can run out of replies: start over, but never repeat the last one.
  if (pool.every((r) => used.has(r.id))) used = new Set(state.used.slice(-1));

  const unusedFor = (tone: VentTone) => pool.filter((r) => r.tone === tone && !used.has(r.id));
  const pickFrom = (tone: VentTone) => weightedPick(unusedFor(tone), situations, rng);

  let order = shuffle(NEXT_TONES[state.lastTone ?? 'start'], rng);
  const short = message.trim().split(/\s+/).filter(Boolean).length <= 3;
  if (short && state.lastTone && order.includes('invite-more')) {
    order = ['invite-more', ...order.filter((t) => t !== 'invite-more')];
  }
  // fallbacks: any other tone, then anything at all
  const fallback = shuffle(
    ALL_TONES.filter((t) => t !== state.lastTone && !order.includes(t)),
    rng,
  );

  for (const tone of [...order, ...fallback]) {
    const reply = pickFrom(tone);
    if (reply) return { reply, state: { used: [...used, reply.id], lastTone: reply.tone } };
  }
  // Only replies tagged for other situations (or the last tone) are left: take any unused one.
  const anyLeft = pool.filter((r) => !used.has(r.id));
  const reply = anyLeft[Math.floor(rng() * anyLeft.length)] ?? pool[0]!;
  return { reply, state: { used: [...used, reply.id], lastTone: reply.tone } };
}

/** 900–1600ms, so the reply doesn't land instantly. */
export function typingDelay(rng: () => number = Math.random, min = 900, max = 1600) {
  return Math.round(min + rng() * (max - min));
}
