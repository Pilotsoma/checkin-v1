import copyJson from '@content/copy/en.json';

/** All UI strings, from content/copy/en.json. */
export const copy = copyJson;

/** Fill {placeholders}: fill("Hey {name}.", { name: "Sai" }) → "Hey Sai." */
export function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (m, key: string) => (key in vars ? String(vars[key]) : m));
}

export const minutes = (n: number) =>
  n === 1 ? copy.common.minuteSingular : fill(copy.common.minutes, { n: Number.isInteger(n) ? n : n.toFixed(1) });
