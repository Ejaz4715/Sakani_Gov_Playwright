import { Page, Locator, expect } from '@playwright/test';
import { BasePage, APP_READY_TIMEOUT } from './BasePage';
import { HousingDesignsObjects } from '@objects/HousingDesignsObjects';

/**
 * Housing Designs catalogue — `/app/housing-designs`
 *
 * Browsable catalogue of engineering designs with room/bathroom chips, a price
 * range and three land-dimension inputs, which are the only fields on the page
 * carrying real ids.
 */
export class HousingDesignsPage extends BasePage {
  protected readonly path = '/app/housing-designs';

  readonly housingDesignsObjects: HousingDesignsObjects;

  constructor(page: Page) {
    super(page);
    this.housingDesignsObjects = new HousingDesignsObjects(page);
  }

  get heading(): Locator { return this.housingDesignsObjects.heading; }
  get availableDesignsHeading(): Locator { return this.housingDesignsObjects.availableDesignsHeading; }
  get designCards(): Locator { return this.housingDesignsObjects.designCards; }
  get minPrice(): Locator { return this.housingDesignsObjects.minPrice; }
  get maxPrice(): Locator { return this.housingDesignsObjects.maxPrice; }
  get landWidth(): Locator { return this.housingDesignsObjects.landWidth; }
  get landLength(): Locator { return this.housingDesignsObjects.landLength; }
  get frontStreetWidth(): Locator { return this.housingDesignsObjects.frontStreetWidth; }

  async open(): Promise<void> {
    await this.gotoUntilReady(this.housingDesignsObjects.heading);
  }

  async expectLoaded(): Promise<void> {
    await expect(this.housingDesignsObjects.heading.first()).toBeVisible({ timeout: APP_READY_TIMEOUT });
  }

  /** A room / bathroom count chip, e.g. "3" or "5+". */
  chip(label: string): Locator {
    return this.housingDesignsObjects.chip(label);
  }

  async designCount(): Promise<number> {
    return this.housingDesignsObjects.designCards.count();
  }

  /** Wait for the catalogue to settle on either designs or an empty state. */
  async waitForCatalogue(timeout = 60_000): Promise<void> {
    await expect
      .poll(
        async () => {
          if ((await this.housingDesignsObjects.designCards.count()) > 0) return 'populated';
          const body = await this.housingDesignsObjects.body
            .innerText()
            .catch(() => '');
          return /no result|no design|not found|لا توجد/i.test(body) ? 'empty' : 'loading';
        },
        { timeout, message: 'Housing designs catalogue never settled' }
      )
      .not.toBe('loading');
  }
}
