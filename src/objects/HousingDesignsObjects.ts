import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class HousingDesignsObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get heading(): Locator {
    return this.page.getByRole('heading', {
      name: /Browse available housing designs|تصفح التصاميم/i,
    });
  }

  get availableDesignsHeading(): Locator {
    return this.page.getByRole('heading', {
      name: /Available designs|التصاميم المتاحة/i,
    });
  }

  get designCards(): Locator {
    return this.page.locator('app-design-profile-card');
  }

  get minPrice(): Locator {
    return this.page.getByPlaceholder(/^\s*Min\s*$/i).first();
  }

  get maxPrice(): Locator {
    return this.page.getByPlaceholder(/^\s*Max\s*$/i).first();
  }

  get landWidth(): Locator {
    return this.page.locator('#landWidth');
  }

  get landLength(): Locator {
    return this.page.locator('#landLength');
  }

  get frontStreetWidth(): Locator {
    return this.page.locator('#frontStreetWidth');
  }

  get body(): Locator {
    return this.page.locator('body');
  }

  chip(label: string): Locator {
    return this.page.getByRole('button', { name: new RegExp(`^\\s*${label.replace('+', '\\+')}\\s*$`) }).first();
  }
}
