import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class MarketplaceObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get purposeSelector(): Locator {
    return this.page.getByText(/Property to Buy|Property to Rent|عقار للشراء/).first();
  }

  get searchInput(): Locator {
    return this.page.locator('input[placeholder*="City, Region"], input[placeholder*="المدينة"]');
  }

  get sortByButton(): Locator {
    return this.page
      .getByText('Sort by', { exact: true })
      .or(this.page.getByText('ترتيب حسب', { exact: true }))
      .first();
  }

  get filterButton(): Locator {
    return this.page
      .getByText('Filter', { exact: true })
      .or(this.page.getByText('تصفية', { exact: true }))
      .last();
  }

  get viewMapButton(): Locator {
    return this.page.getByRole('button', { name: /View map|عرض الخريطة/i });
  }

  get projectsTab(): Locator {
    return this.page
      .getByText('Projects', { exact: true })
      .or(this.page.getByText('المشاريع', { exact: true }))
      .last();
  }

  get unitsTab(): Locator {
    return this.page
      .getByText('Units', { exact: true })
      .or(this.page.getByText('الوحدات', { exact: true }))
      .last();
  }

  get resultsSummary(): Locator {
    return this.page.getByText(/^\s*\d+\s+(Projects|Unit Models|مشروع|نموذج)/).first();
  }

  get resultCards(): Locator {
    return this.page.locator('app-marketplace-card');
  }

  get chipForYou(): Locator {
    return this.page.getByText(/^\s*(For you|لك)\s*$/).first();
  }

  get chipRegisterInterested(): Locator {
    return this.page.getByText(/Register Interested/i).first();
  }

  get chipUnderConstruction(): Locator {
    return this.page.getByText(/Under construction/i).first();
  }

  get chipPropertyType(): Locator {
    return this.page.getByText(/^\s*Property type\s*$/).first();
  }

  get chipPrice(): Locator {
    return this.page.getByText(/^\s*Price\s*$/).first();
  }

  get chipBedrooms(): Locator {
    return this.page.getByText(/^\s*Bedrooms\s*$/).first();
  }

  get suggestionPanelAnchor(): Locator {
    return this.page.getByText(/Show more results|نتائج أخرى/i).first();
  }

  get sortModal(): Locator {
    return this.page.locator('.modal.show, ngb-modal-window').filter({ hasText: /Sort/i });
  }

  get filterPanel(): Locator {
    return this.page
      .locator('.modal.show, ngb-modal-window, .offcanvas.show')
      .filter({ hasText: /Filters|Eligibility type/i });
  }

  get filterApply(): Locator {
    return this.filterPanel.getByRole('button', { name: /^\s*(Apply|تطبيق)\s*$/ });
  }

  get filterClear(): Locator {
    return this.filterPanel.getByRole('button', { name: /^\s*(Clear|مسح)\s*$/ });
  }

  get rangeFields(): Locator {
    return this.filterPanel.locator('input.form-control.fw-bold');
  }

  get minPrice(): Locator {
    return this.rangeFields.nth(0);
  }

  get maxPrice(): Locator {
    return this.rangeFields.nth(1);
  }

  get minArea(): Locator {
    return this.rangeFields.nth(2);
  }

  get maxArea(): Locator {
    return this.rangeFields.nth(3);
  }

  locationSuggestion(term: string): Locator {
    return this.page.getByText(new RegExp(term, 'i')).nth(1);
  }

  sortOption(option: string): Locator {
    return this.sortModal.first().getByText(option, { exact: true });
  }

  filterOption(label: string): Locator {
    return this.filterPanel.first().getByText(label, { exact: true }).first();
  }
}
