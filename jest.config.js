/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  // `isolatedModules` in tsconfig makes ts-jest transpile only; type checking is `npm run typecheck`
  transform: { '^.+\\.ts$': 'ts-jest' },
  setupFiles: ['<rootDir>/tests/setup-env.ts'],
  // Starting an in-memory MongoDB can take a few seconds (longer on the first download)
  testTimeout: 30000,
  collectCoverageFrom: ['src/**/*.ts', '!src/server.ts', '!src/scripts/**', '!src/types/**'],
};
