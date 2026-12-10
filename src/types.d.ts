// Metro's require.context (used in src/lib/content-sources.ts)
type MetroRequireContext = { keys(): string[]; (id: string): unknown };

interface NodeRequire {
  context(directory: string, useSubdirectories?: boolean, regExp?: RegExp): MetroRequireContext;
}

declare namespace NodeJS {
  interface Require {
    context(directory: string, useSubdirectories?: boolean, regExp?: RegExp): MetroRequireContext;
  }
}
