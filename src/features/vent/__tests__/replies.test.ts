import { ventResponses } from '@/lib/content';
import type { VentResponse } from '@/lib/content-schema';
import { initialReplyState, NEXT_TONES, pickReply, typingDelay, type ReplyState } from '../replies';

/** small seeded RNG so tests are repeatable */
function seeded(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function session(n: number, situations: string[], seed: number, messages: string[] = []) {
  const rng = seeded(seed);
  let state: ReplyState = initialReplyState;
  const out: VentResponse[] = [];
  for (let i = 0; i < n; i++) {
    const r = pickReply(ventResponses, state, {
      situations,
      rng,
      message: messages[i] ?? 'this is a normal length message',
    });
    out.push(r.reply);
    state = r.state;
  }
  return out;
}

test('the first reply acknowledges', () => {
  for (let seed = 1; seed < 20; seed++) expect(session(1, [], seed)[0]!.tone).toBe('acknowledge');
});

test('never repeats a reply within a session, until every reply has been used', () => {
  // With no situations picked, every untagged reply is available.
  const general = ventResponses.filter((r) => r.tags.length === 0).length;
  for (let seed = 1; seed < 30; seed++) {
    const ids = session(general, [], seed).map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  }
});

test('no repeats even when a situation is picked', () => {
  for (const sit of ['school-stress', 'friends', 'anxious', 'lonely']) {
    const ids = session(40, [sit], 7).map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  }
});

test('tones rotate: never the same tone twice in a row, and each step follows NEXT_TONES', () => {
  for (let seed = 1; seed < 30; seed++) {
    const replies = session(30, ['friends'], seed);
    for (let i = 1; i < replies.length; i++) {
      expect(replies[i]!.tone).not.toBe(replies[i - 1]!.tone);
      expect(NEXT_TONES[replies[i - 1]!.tone]).toContain(replies[i]!.tone);
    }
  }
});

test('never uses a reply tagged for a different situation', () => {
  const replies = session(30, ['school-stress'], 3);
  for (const r of replies) {
    if (r.tags.length) expect(r.tags).toContain('school-stress');
  }
});

test('prefers replies tagged for the chosen situation', () => {
  const pool: VentResponse[] = [
    { id: 'general', text: 'general', tone: 'acknowledge', tags: [] },
    { id: 'tagged', text: 'tagged', tone: 'acknowledge', tags: ['school-stress'] },
  ];
  let tagged = 0;
  const rng = seeded(11);
  for (let i = 0; i < 400; i++) {
    if (pickReply(pool, initialReplyState, { situations: ['school-stress'], rng }).reply.id === 'tagged') tagged++;
  }
  // weight 3 vs 1 → ~75%
  expect(tagged / 400).toBeGreaterThan(0.65);
  expect(tagged / 400).toBeLessThan(0.85);
});

test('a very short message gets an invitation to say more', () => {
  const rng = seeded(5);
  let state: ReplyState = { used: [], lastTone: 'acknowledge' };
  const r = pickReply(ventResponses, state, { message: 'idk', rng });
  expect(r.reply.tone).toBe('invite-more');
  state = r.state;
});

test('a long session that runs out starts over without repeating the last reply', () => {
  const pool: VentResponse[] = [
    { id: 'a', text: 'a', tone: 'acknowledge', tags: [] },
    { id: 'b', text: 'b', tone: 'validate', tags: [] },
  ];
  const rng = seeded(2);
  let state: ReplyState = initialReplyState;
  const ids: string[] = [];
  for (let i = 0; i < 6; i++) {
    const r = pickReply(pool, state, { rng });
    ids.push(r.reply.id);
    state = r.state;
  }
  for (let i = 1; i < ids.length; i++) expect(ids[i]).not.toBe(ids[i - 1]);
});

test('typing delay stays between 900 and 1600ms', () => {
  const rng = seeded(9);
  for (let i = 0; i < 200; i++) {
    const d = typingDelay(rng);
    expect(d).toBeGreaterThanOrEqual(900);
    expect(d).toBeLessThanOrEqual(1600);
  }
});
