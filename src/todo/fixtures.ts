import { test as base, expect } from '@playwright/test';
import { TodoPage } from './todo-page.js';
import { TODO_ITEMS } from './test-data.js';
type TodoFixtures = {
  todoPage: TodoPage;
  todoPageWithItems: TodoPage;
};

export const test = base.extend<TodoFixtures>({
  todoPage: async ({ page }, use) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await use(todoPage);
  },
  todoPageWithItems: async ({ todoPage }, use) => {
    await todoPage.addTodos(TODO_ITEMS);
    await expect(todoPage.todoTitles).toHaveText(TODO_ITEMS);
    await use(todoPage);
  },
});

export { expect } from '@playwright/test';
