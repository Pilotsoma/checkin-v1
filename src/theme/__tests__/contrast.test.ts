import { colors, type ColorScheme, type SemanticColors } from '../colors';

/** WCAG 2.x relative luminance / contrast ratio. */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

// Every text-on-background pairing the app uses.
const pairs: [keyof SemanticColors, keyof SemanticColors][] = [
  ['text', 'bg'],
  ['textSoft', 'bg'],
  ['text', 'surface'],
  ['textSoft', 'surface'],
  ['text', 'surfaceTint'],
  ['textSoft', 'surfaceTint'],
  ['onAccent', 'accent'],
];

describe.each(['light', 'dark'] as ColorScheme[])('%s theme', (scheme) => {
  test.each(pairs)('%s on %s passes WCAG AA (4.5:1)', (fg, bg) => {
    expect(contrast(colors[scheme][fg], colors[scheme][bg])).toBeGreaterThanOrEqual(4.5);
  });

  test('selected borders are visible against surfaces (3:1)', () => {
    expect(contrast(colors[scheme].lineStrong, colors[scheme].surfaceTint)).toBeGreaterThanOrEqual(3);
  });
});

test('white on sky fails AA, which is why buttons use navy text', () => {
  expect(contrast('#FFFFFF', '#4BAEF2')).toBeLessThan(4.5);
});
