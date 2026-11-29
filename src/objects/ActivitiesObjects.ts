import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';
import { ActivityModule } from '@data/testData';

const EMPTY_STATE_PATTERN = /no .{0,40}(found|yet)|don['']t have any|لا توجد|لا يوجد/i;

export class ActivitiesObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  heading(module: ActivityModule): Locator {
    return this.page.getByRole('heading', { name: module.heading }).first();
  }

  emptyState(module: ActivityModule): Locator {
    return this.page
      .getByText(module.emptyText ? apostropheAgnostic(module.emptyText) : EMPTY_STATE_PATTERN)
      .first();
  }

  tab(label: string): Locator {
    const name = new RegExp(`^\\s*${escapeRegExp(label)}\\s*$`);
    return this.page
      .getByRole('link', { name })
      .or(this.page.getByRole('tab', { name }))
      .first();
  }

  action(name: string | RegExp): Locator {
    return this.page.getByRole('button', { name }).or(this.page.getByRole('link', { name })).first();
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function apostropheAgnostic(text: string): RegExp {
  return new RegExp(escapeRegExp(text).replace(/['']/g, "['']"), 'i');
}
