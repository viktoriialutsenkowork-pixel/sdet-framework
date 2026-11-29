import { test, expect } from '@playwright/test';
import { TodoPage, type Filter } from '../../src/todo/todo-page.js';
const ITEM1 = 'Item 1';
const ITEM2 = 'Item 2';
const ITEM3 = 'Item 3';
const TODO_ITEMS = [ITEM1, ITEM2, ITEM3];

type FilterCase = {
  startFilter: Filter;
  checkedFilter: Filter;
  expected: string[];
};
const FILTER_CASES: FilterCase[] = [
  { startFilter: 'Active', checkedFilter: 'All', expected: TODO_ITEMS },
  { startFilter: 'Completed', checkedFilter: 'Active', expected: [ITEM1, ITEM3] },
  { startFilter: 'All', checkedFilter: 'Completed', expected: [ITEM2] },
];

test.describe('Todo app', () => {
  let todoPage: TodoPage;

  test.beforeEach('open application', async ({ page }) => {
    todoPage = new TodoPage(page);
    await todoPage.goto();
  });

  //this test was selected for smoke as it is quick check that main functionality of application as additing todo to list works.
  test('adds a single todo', { tag: '@smoke' }, async () => {
    await todoPage.addTodos([ITEM1]);
    await expect(todoPage.todoTitles).toHaveText([ITEM1]);
  });

  test('shows todos in order they were added', async () => {
    await todoPage.addTodos(TODO_ITEMS);
    await expect(todoPage.todoTitles).toHaveText(TODO_ITEMS);
  });

  test('removes a deleted todo from the list', async () => {
    await todoPage.addTodos(TODO_ITEMS.slice(0, 2));
    await expect(todoPage.todoTitles).toHaveText(TODO_ITEMS.slice(0, 2));

    await todoPage.deleteTodo(ITEM1);
    await expect(todoPage.todoTitles).toHaveText([ITEM2]);
  });

  test('updates the items left counter when a todo is completed', async () => {
    await todoPage.addTodos(TODO_ITEMS);
    await expect(todoPage.itemsLeftCounter).toHaveText('3 items left');

    await todoPage.completeTodo(ITEM2);
    await expect(todoPage.itemsLeftCounter).toHaveText('2 items left');
  });

  for (const filterCase of FILTER_CASES) {
    test(`'${filterCase.checkedFilter}' filter shows the matching todos`, async () => {
      await todoPage.addTodos(TODO_ITEMS);
      await expect(todoPage.todoTitles).toHaveText(TODO_ITEMS);

      await todoPage.completeTodo(ITEM2);
      await expect(todoPage.todoCheckbox(ITEM2)).toBeChecked();

      await todoPage.selectFilter(filterCase.startFilter);
      await todoPage.selectFilter(filterCase.checkedFilter);
      await expect(todoPage.todoTitles).toHaveText(filterCase.expected);
    });
  }

  test('clears completed todos', async () => {
    await todoPage.addTodos(TODO_ITEMS);
    await expect(todoPage.todoTitles).toHaveText(TODO_ITEMS);

    await todoPage.completeTodo(ITEM1);
    await todoPage.clearCompleted();
    await expect(todoPage.todoTitles).toHaveText([ITEM2, ITEM3]);
  });
});
