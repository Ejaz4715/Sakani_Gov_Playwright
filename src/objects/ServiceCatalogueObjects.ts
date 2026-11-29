import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class ServiceCatalogueObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get mainContent(): Locator {
    return this.page.getByRole('main');
  }

  get pageHeading(): Locator {
    return this.mainContent.getByRole('heading', { name: /^(Services|الخدمات)$/i });
  }

  get allTab(): Locator {
    return this.mainContent.getByRole('tab', { name: /^(All|الكل)$/i });
  }

  get categoryHeadings(): Locator {
    return this.mainContent.getByRole('heading', { level: 2 });
  }

  get searchInput(): Locator {
    return this.mainContent.getByRole('search').getByRole('textbox');
  }

  get searchButton(): Locator {
    return this.mainContent.getByRole('button', { name: /^(Search|بحث)$/i });
  }

  get searchResultsHeading(): Locator {
    return this.mainContent.getByRole('heading', { name: /^(Search results|نتائج البحث)/i });
  }

  get noResultsHeading(): Locator {
    return this.mainContent.getByRole('heading', { name: /^(No results|لا توجد نتائج)$/i });
  }

  get resetButton(): Locator {
    return this.mainContent.getByRole('button', { name: /^(Reset|إعادة تعيين|إعادة ضبط)$/i });
  }

  get serviceCards(): Locator {
    return this.mainContent.getByRole('article');
  }

  serviceCard(serviceName: RegExp): Locator {
    return this.serviceCards.filter({ hasText: serviceName }).first();
  }

  serviceCardIcon(card: Locator): Locator {
    return card.locator('svg').first();
  }

  serviceCardTitle(card: Locator): Locator {
    return card.locator('[class*="titleContainer"]');
  }

  serviceCardDescription(card: Locator): Locator {
    return card.locator('[class*="descriptionContainer"]');
  }

  viewDetailsButton(card: Locator): Locator {
    return card.getByRole('button', { name: /^(View Details|عرض التفاصيل)$/i });
  }

  startServiceButton(card: Locator): Locator {
    return card.getByRole('button', { name: /^(Start service|ابدأ الخدمة)$/i });
  }

  get serviceFlowHeading(): Locator {
    return this.page.getByRole('heading', {
      name: /Eligibility Checker|Eligibility Check|فاحص الأهلية|فحص الأهلية/i,
    }).first();
  }
}
