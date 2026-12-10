/** Unit tests cover the pure logic in src/lib and src/features, plus a content lint. */
module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/__tests__/**/*.test.ts?(x)'],
  moduleNameMapper: {
    // require.context is a Metro feature; in tests we read content files from disk instead.
    '^@/lib/content-sources$': '<rootDir>/src/lib/content-sources.node.ts',
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@content/(.*)$': '<rootDir>/content/$1',
    '^@assets/(.*)$': '<rootDir>/assets/$1',
  },
};
