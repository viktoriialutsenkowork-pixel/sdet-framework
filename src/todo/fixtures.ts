import { test as base } from '@playwright/test';
import { TodoPage } from './todo-page.js';
type TodoFixtures = {
  todoPage: TodoPage;
};

export const test = base.extend<TodoFixtures>({
  // homePage: the Toolshop home page, already opened, with the initial product list loaded.
  // Navigates here because every Toolshop test starts on the home page.
  todoPage: async ({ page }, use) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await use(todoPage);
  },
});

export { expect } from '@playwright/test';
