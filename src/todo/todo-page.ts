import type { Locator, Page } from '@playwright/test';
export type Filter = 'All' | 'Active' | 'Completed';

// Locators (fixed and parameterized) are readonly fields; actions are methods.
export class TodoPage {
  readonly newTodoInput: Locator;
  readonly todoTitles: Locator;
  readonly itemsLeftCounter: Locator;
  readonly clearCompletedButton: Locator;
  readonly todoRow: (title: string) => Locator;
  readonly deleteTodoButton: (title: string) => Locator;
  readonly todoCheckbox: (title: string) => Locator;
  readonly filterLink: (filterName: Filter) => Locator;

  constructor(private readonly page: Page) {
    this.newTodoInput = page.getByRole('textbox', { name: 'What needs to be done?' });
    this.todoTitles = page.getByTestId('todo-title');
    this.itemsLeftCounter = page.getByTestId('todo-count');
    this.clearCompletedButton = page.getByRole('button', { name: 'Clear completed' });
    this.todoRow = (title: string) =>
      page.getByRole('listitem').filter({ has: this.todoTitles.getByText(title, { exact: true }) });
    this.deleteTodoButton = (title: string) => this.todoRow(title).getByLabel('Delete');
    this.todoCheckbox = (title: string) => this.todoRow(title).getByLabel('Toggle Todo');
    this.filterLink = (filterName: Filter) =>
      page.getByRole('link', { name: filterName, exact: true });
  }

  async goto(): Promise<void> {
    await this.page.goto('');
  }

  async addTodos(items: readonly string[]): Promise<void> {
    for (const item of items) {
      await this.newTodoInput.fill(item);
      await this.newTodoInput.press('Enter');
    }
  }

  async deleteTodo(title: string): Promise<void> {
    await this.todoRow(title).hover();
    await this.deleteTodoButton(title).click();
  }

  async completeTodo(title: string): Promise<void> {
    await this.todoCheckbox(title).check();
  }

  async selectFilter(filterName: Filter): Promise<void> {
    await this.filterLink(filterName).click();
  }

  async clearCompleted(): Promise<void> {
    await this.clearCompletedButton.click();
  }
}
