/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'jsdom',
  setupFiles: ['<rootDir>/jest.polyfills.cjs'],
  roots: ['<rootDir>/src', '<rootDir>/test'],
  maxWorkers: 2,
  moduleNameMapper: {
    '^@/lib/env$': '<rootDir>/test/mocks/env.ts',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transform: {
    '^.+\\.[jt]sx?$': [
      'ts-jest',
      {
        tsconfig: 'tsconfig.app.json',
        diagnostics: false,
      },
    ],
  },
  collectCoverageFrom: ['src/containers/**/*.{ts,tsx}'],
};
