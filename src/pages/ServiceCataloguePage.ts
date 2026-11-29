import { Page, expect } from '@playwright/test';
import { BasePage, APP_READY_TIMEOUT } from './BasePage';
import { ServiceCatalogueObjects } from '@objects/ServiceCatalogueObjects';

const SERVICE_CATALOGUE_TIMEOUT = 30_000;

export class ServiceCataloguePage extends BasePage {
  protected readonly path = '/services/service-catalog';

  readonly serviceCatalogueObjects: ServiceCatalogueObjects;

  constructor(page: Page) {
    super(page);
    this.serviceCatalogueObjects = new ServiceCatalogueObjects(page);
  }

  async open(): Promise<void> {
    await this.page.goto(`${this.path}?lang=en`, { waitUntil: 'load' });
    await expect(this.serviceCatalogueObjects.pageHeading).toBeVisible({
      timeout: APP_READY_TIMEOUT,
    });
  }

  async expectDefaultServicesView(): Promise<void> {
    await expect(this.serviceCatalogueObjects.pageHeading).toBeVisible({
      timeout: APP_READY_TIMEOUT,
    });
    await expect(this.serviceCatalogueObjects.allTab).toHaveAttribute('aria-selected', 'true');

    const categoryHeadings = this.serviceCatalogueObjects.categoryHeadings;
    await expect(categoryHeadings.first()).toBeVisible({ timeout: SERVICE_CATALOGUE_TIMEOUT });
    const categoryCount = await categoryHeadings.count();
    for (let index = 0; index < categoryCount; index++) {
      await expect(categoryHeadings.nth(index)).toBeVisible();
    }
    await expect(this.serviceCatalogueObjects.serviceCards.first()).toBeVisible();
  }

  async search(keyword: string): Promise<void> {
    await this.serviceCatalogueObjects.searchInput.fill(keyword);
    await this.serviceCatalogueObjects.searchButton.click();
  }

  async searchForFirstService(): Promise<string> {
    const firstCard = this.serviceCatalogueObjects.serviceCards.first();
    const title = await this.serviceCatalogueObjects.serviceCardTitle(firstCard).innerText();
    const keyword = title.trim().split(/\s+/)[0];
    await this.search(keyword);
    return keyword;
  }

  async expectMatchingSearchResults(keyword: string): Promise<void> {
    await expect(this.serviceCatalogueObjects.searchResultsHeading).toBeVisible({
      timeout: SERVICE_CATALOGUE_TIMEOUT,
    });
    await expect(this.serviceCatalogueObjects.searchResultsHeading).toContainText(keyword);
    await expect(
      this.serviceCatalogueObjects.serviceCards.filter({ hasText: keyword }).first(),
    ).toBeVisible();
  }

  async expectNoResultsAndResetOption(): Promise<void> {
    await expect(this.serviceCatalogueObjects.noResultsHeading).toBeVisible({
      timeout: SERVICE_CATALOGUE_TIMEOUT,
    });
    await expect(this.serviceCatalogueObjects.resetButton).toBeVisible();
  }

  async expectServiceCardsHaveContentAndActions(): Promise<void> {
    const cards = this.serviceCatalogueObjects.serviceCards;
    const cardCount = await cards.count();
    expect(cardCount).toBeGreaterThan(0);

    for (let index = 0; index < cardCount; index++) {
      const card = cards.nth(index);
      await expect(this.serviceCatalogueObjects.serviceCardIcon(card)).toBeVisible();
      await expect(this.serviceCatalogueObjects.serviceCardTitle(card)).toBeVisible();
      await expect(this.serviceCatalogueObjects.serviceCardTitle(card)).toContainText(/\S/);
      await expect(this.serviceCatalogueObjects.serviceCardDescription(card)).toBeVisible();
      await expect(this.serviceCatalogueObjects.serviceCardDescription(card)).toContainText(/\S/);
      await expect(this.serviceCatalogueObjects.viewDetailsButton(card)).toBeVisible();
      await expect(this.serviceCatalogueObjects.startServiceButton(card)).toBeVisible();
    }
  }

  async startEligibilityServiceAndExpectFlow(): Promise<void> {
    const eligibilityService = this.serviceCatalogueObjects.serviceCard(
      /Eligibility Checker|فاحص الأهلية/i,
    );
    await this.serviceCatalogueObjects.startServiceButton(eligibilityService).click();
    await this.page.waitForURL(
      (url) => /eligibility/i.test(url.pathname) && !/\/auth\/login/i.test(url.pathname),
      { waitUntil: 'commit', timeout: 90_000 },
    );
    await expect(this.serviceCatalogueObjects.serviceFlowHeading).toBeVisible({
      timeout: SERVICE_CATALOGUE_TIMEOUT,
    });
  }

  async resetSearchAndExpectDefaultView(): Promise<void> {
    await this.serviceCatalogueObjects.resetButton.click();
    await expect(this.serviceCatalogueObjects.searchInput).toHaveValue('');
    await expect(this.serviceCatalogueObjects.searchResultsHeading).toHaveCount(0);
    await expect(this.serviceCatalogueObjects.noResultsHeading).toHaveCount(0);
    await this.expectDefaultServicesView();
  }
}
