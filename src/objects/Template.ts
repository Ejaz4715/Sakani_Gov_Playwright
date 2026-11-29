import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class Template extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get emptyStateHeading(): Locator {
    return this.page.getByText('ليس لديك جمهور');
  }
}
