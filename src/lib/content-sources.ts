/**
 * Collects every exercise file in content/exercises and every recording in
 * assets/audio using Metro's require.context, so adding a file is enough:
 * no list to update. (Tests use content-sources.node.ts instead.)
 */
const exerciseCtx = require.context('../../content/exercises', false, /\.json$/);
const audioCtx = require.context('../../assets/audio', true, /\.(mp3|m4a|aac|wav)$/);

export const exerciseFiles: { file: string; data: unknown }[] = exerciseCtx.keys().map((key) => ({
  file: `content/exercises/${key.replace(/^\.\//, '')}`,
  data: exerciseCtx(key),
}));

/** e.g. { "box-breathing/in.m4a": <asset> } */
export const audioFiles: Record<string, number> = Object.fromEntries(
  audioCtx.keys().map((key) => [key.replace(/^\.\//, ''), audioCtx(key) as number]),
);
