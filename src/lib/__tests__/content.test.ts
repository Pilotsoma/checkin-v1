/**
 * Content lint: run `npm run validate-content` after editing anything in content/.
 * It fails with a readable list if a file doesn't match its schema.
 */
import { contentErrors, exercises, resources, situations, ventResponses } from '../content';

test('every content file is valid', () => {
  expect(contentErrors).toEqual([]);
});

test('ships the three v1 exercises', () => {
  const ids = exercises.map((e) => e.id);
  expect(ids).toEqual(expect.arrayContaining(['box-breathing', 'slow-exhale', 'grounding-54321']));
});

test('has at least 60 vent replies, spread over all four tones', () => {
  expect(ventResponses.length).toBeGreaterThanOrEqual(60);
  for (const tone of ['acknowledge', 'validate', 'stay-with-you', 'invite-more']) {
    expect(ventResponses.filter((r) => r.tone === tone).length).toBeGreaterThanOrEqual(10);
  }
});

test('vent replies have no exclamation marks', () => {
  expect(ventResponses.filter((r) => r.text.includes('!')).map((r) => r.id)).toEqual([]);
});

test('crisis resources include 988, 741741 and 911', () => {
  const numbers = resources.lines.flatMap((l) => l.actions.map((a) => a.number));
  expect(numbers).toEqual(expect.arrayContaining(['988', '741741', '911']));
});

test('every situation and exercise has review fields', () => {
  for (const item of [...situations, ...exercises]) {
    expect(['draft', 'reviewed']).toContain(item.reviewStatus);
    if (item.reviewStatus === 'reviewed') expect(item.reviewedBy).toBeTruthy();
  }
});
