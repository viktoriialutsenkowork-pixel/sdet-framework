import { defineConfig, devices } from '@playwright/test';
import type { ToolshopOptions } from './src/toolshop/fixtures.js';
import dotenv from 'dotenv';
const TODO_URL = 'https://demo.playwright.dev/todomvc/';
const TOOLSHOP_URL = 'https://practicesoftwaretesting.com/';
const TOOLSHOP_API_URL = 'https://api.practicesoftwaretesting.com';
const CONSOLE_ERROR_MODE = process.env.CONSOLE_ERRORS === 'fail' ? 'fail' : 'report';

dotenv.config({ quiet: true });
export default defineConfig<ToolshopOptions>({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 4,
  reporter: 'html',
  use: {
    trace: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },
  projects: [
    {
      name: 'todo-chromium',
      testDir: './tests/todo',
      use: { ...devices['Desktop Chrome'], baseURL: TODO_URL },
    },

    {
      name: 'todo-firefox',
      testDir: './tests/todo',
      use: { ...devices['Desktop Firefox'], baseURL: TODO_URL },
    },

    {
      name: 'todo-webkit',
      testDir: './tests/todo',
      use: { ...devices['Desktop Safari'], baseURL: TODO_URL },
    },
    {
      name: 'toolshop-setup',
      testDir: './tests/setup',
      testMatch: /.*\.setup\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: TOOLSHOP_URL,
        testIdAttribute: 'data-test',
      },
    },
    {
      name: 'toolshop-chromium',
      testDir: './tests/toolshop',
      dependencies: ['toolshop-setup'],
      use: {
        ...devices['Desktop Chrome'],
        baseURL: TOOLSHOP_URL,
        testIdAttribute: 'data-test',
        consoleErrorMode: CONSOLE_ERROR_MODE,
      },
    },

    {
      name: 'toolshop-firefox',
      testDir: './tests/toolshop',
      dependencies: ['toolshop-setup'],
      use: {
        ...devices['Desktop Firefox'],
        baseURL: TOOLSHOP_URL,
        testIdAttribute: 'data-test',
        consoleErrorMode: CONSOLE_ERROR_MODE,
      },
    },

    {
      name: 'toolshop-webkit',
      testDir: './tests/toolshop',
      dependencies: ['toolshop-setup'],
      use: {
        ...devices['Desktop Safari'],
        baseURL: TOOLSHOP_URL,
        testIdAttribute: 'data-test',
        consoleErrorMode: CONSOLE_ERROR_MODE,
      },
    },
    {
      name: 'toolshop-api',
      testDir: './tests/toolshop-api',
      use: {
        baseURL: TOOLSHOP_API_URL,
      },
    },
  ],
});
