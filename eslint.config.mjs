// @ts-check
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default defineConfig([
  globalIgnores([
    'node_modules/',
    'playwright-report/',
    'test-results/',
    'scratch/',
    'ts-practice/',
    'eslint.config.mjs',
  ]),
  {
    files: ['**/*.ts'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
      },
    },
  },
  {
    files: ['tests/**', 'src/**'],
    extends: [playwright.configs['flat/recommended']],
    rules: {
      'playwright/expect-expect': [
        'error',
        {
          assertFunctionPatterns: ['^assert.*', '^verify.*', '^expect.*'],
        },
      ],
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-page-pause': 'error',
    },
  },
  {
    files: ['tests/setup/**'],
    rules: {
      // Setup files prepare state; their checks are readiness waits inside page objects.
      'playwright/expect-expect': 'off',
    },
  },
]);
