/// <reference types="node" />
/* Node/Jest version of content-sources.ts: reads the same folders from disk. */
import fs from 'fs';
import path from 'path';

const root = path.resolve(__dirname, '../..');
const exDir = path.join(root, 'content/exercises');

export const exerciseFiles: { file: string; data: unknown }[] = fs
  .readdirSync(exDir)
  .filter((f) => f.endsWith('.json'))
  .sort()
  .map((f) => ({ file: `content/exercises/${f}`, data: JSON.parse(fs.readFileSync(path.join(exDir, f), 'utf8')) }));

function walk(dir: string, base = ''): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(path.join(dir, d.name), `${base}${d.name}/`) : [`${base}${d.name}`],
  );
}

export const audioFiles: Record<string, number> = Object.fromEntries(
  walk(path.join(root, 'assets/audio'))
    .filter((f) => /\.(mp3|m4a|aac|wav)$/.test(f))
    .map((f, i) => [f, i + 1]),
);
