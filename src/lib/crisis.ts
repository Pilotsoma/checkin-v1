import { crisis as crisisContent } from './content';
import type { CrisisFile } from './content-schema';

/**
 * Rule-based crisis detection: no AI, just the reviewed phrase list in
 * content/safety/crisis-phrases.json. When it matches, the app stops and
 * shows real people to talk to instead of a canned reply.
 */

/** lowercase, drop apostrophes, turn every other symbol into a space. */
export function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[’‘`']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export type CrisisMatcher = (text: string) => { matched: boolean; match?: string };

export function createCrisisMatcher(list: Pick<CrisisFile, 'phrases' | 'patterns'>): CrisisMatcher {
  const phrases = list.phrases.map(normalize).filter(Boolean);
  const patterns = (list.patterns ?? []).flatMap((p) => {
    try {
      return [new RegExp(p, 'i')];
    } catch {
      return []; // reported by content validation in dev
    }
  });

  return (text) => {
    const clean = normalize(text);
    if (!clean) return { matched: false };
    const padded = ` ${clean} `;
    const phrase = phrases.find((p) => padded.includes(` ${p} `));
    if (phrase) return { matched: true, match: phrase };
    const pattern = patterns.find((re) => re.test(clean));
    if (pattern) return { matched: true, match: pattern.source };
    return { matched: false };
  };
}

/** The app's matcher, built from content/safety/crisis-phrases.json. */
export const detectCrisis = createCrisisMatcher(crisisContent);
