import { Page, expect } from '@playwright/test';
import { BasePage, APP_READY_TIMEOUT } from './BasePage';
import { FreeLandListingMarketplaceObjects } from '@objects/FreeLandListingMarketplaceObjects';

const ACTION_READY_TIMEOUT = 30_000;
const ASSERT_FAST_TIMEOUT = 10_000;

export class FreeLandListingMarketplacePage extends BasePage {
  protected readonly path = '/supportedLandBooking';

  readonly objects: FreeLandListingMarketplaceObjects;
  private readonly approvedBaseUrl: string;

  constructor(page: Page, approvedBaseUrl?: string) {
    super(page);
    this.objects = new FreeLandListingMarketplaceObjects(page);
    this.approvedBaseUrl = (
      approvedBaseUrl ??
      process.env.BASE_URL ??
      'https://pre-sakani-fe.housingapps.sa'
    ).replace(/\/$/, '');
  }

  async ensureApprovedEnvironment(): Promise<void> {
    const currentUrl = this.page.url();
    expect(
      currentUrl.startsWith(this.approvedBaseUrl),
      `Blocked: navigated outside approved Pre-Prod host (${this.approvedBaseUrl}). Actual URL: ${currentUrl}`
    ).toBeTruthy();
  }

  async ensureLanguage(language: 'en' | 'ar'): Promise<void> {
    const expectedDir = language === 'en' ? 'ltr' : 'rtl';
    await expect(this.objects.languageToggleButton).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    const currentLang = (await this.objects.htmlRoot.getAttribute('lang')) ?? '';
    if (!currentLang.toLowerCase().startsWith(language)) {
      await this.objects.languageToggleButton.click();
    }
    await expect(this.objects.htmlRoot).toHaveAttribute('lang', new RegExp(`^${language}`, 'i'), {
      timeout: ACTION_READY_TIMEOUT,
    });
    await expect(this.objects.htmlRoot).toHaveAttribute('dir', expectedDir, {
      timeout: ACTION_READY_TIMEOUT,
    });
  }

  async openHomePage(language: 'en' | 'ar'): Promise<void> {
    await this.page.goto(`${this.approvedBaseUrl}/`, { waitUntil: 'load' });
    await this.ensureApprovedEnvironment();
    await expect(this.objects.languageToggleButton).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await this.ensureLanguage(language);
  }

  async openLandsFromNavigationMenu(language: 'en' | 'ar'): Promise<void> {
    const hasTopLevelLands = await this.objects.headerNavLandsEntry.isVisible();
    if (hasTopLevelLands) {
      await this.objects.headerNavLandsEntry.click();
    } else {
      await expect(this.objects.headerServicesMenuButton).toBeVisible({ timeout: ASSERT_FAST_TIMEOUT });
      await this.objects.headerServicesMenuButton.click();
      await expect(
        this.objects.headerDropdownLandsEntry,
        'Navigation menu must expose a "Lands" / "الأراضي" entry to access the Land Listing Marketplace'
      ).toBeVisible({ timeout: ASSERT_FAST_TIMEOUT });
      await this.objects.headerDropdownLandsEntry.click();
    }

    await expect(this.page).toHaveURL(/\/supportedLandBooking(?:\?|$)/, {
      timeout: ACTION_READY_TIMEOUT,
    });
    await this.ensureApprovedEnvironment();
    await this.expectProjectsAndInfoDisplayed(language);
  }

  async openMarketplace(language: 'en' | 'ar'): Promise<void> {
    await this.page.goto(`${this.approvedBaseUrl}${this.path}`, { waitUntil: 'load' });
    await this.ensureApprovedEnvironment();
    await expect(this.objects.pageHeading).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await expect(this.objects.firstLandCard).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await this.ensureLanguage(language);
    await expect(this.objects.projectsTab).toHaveAttribute('aria-selected', 'true', {
      timeout: ACTION_READY_TIMEOUT,
    });
  }

  async readProjectsTabCountOrNull(): Promise<number | null> {
    const rawText = (await this.objects.projectsTab.innerText()).trim();
    const match = rawText.match(/\d+/);
    return match ? Number(match[0]) : null;
  }

  async getProjectsTabCount(): Promise<number> {
    let parsedCount: number | null = null;
    await expect
      .poll(
        async () => {
          parsedCount = await this.readProjectsTabCountOrNull();
          return parsedCount;
        },
        {
          timeout: ACTION_READY_TIMEOUT,
          message: 'Projects tab should display a numeric count',
        }
      )
      .not.toBeNull();
    return parsedCount!;
  }

  async expectProjectsAndInfoDisplayed(language: 'en' | 'ar'): Promise<void> {
    const expectedHeading = language === 'en' ? /^Lands$/i : /^الأراضي$/;
    const expectedPricePattern =
      language === 'en' ? /^(Free|[\d,]+)$/i : /^(مجانًا|[\d,]+)$/;
    const expectedAreaPattern = language === 'en' ? /\d[\d,]*\s*m²/i : /\d[\d,]*\s*م²/;
    const expectedViewDetailsLabel = language === 'en' ? /^View Details$/i : /^عرض التفاصيل$/;

    await expect(this.objects.pageHeading).toContainText(expectedHeading, {
      timeout: ACTION_READY_TIMEOUT,
    });
    await expect(this.objects.projectsTab).toHaveAttribute('aria-selected', 'true');
    await expect(this.objects.firstLandCard).toBeVisible({ timeout: ACTION_READY_TIMEOUT });

    const cardCount = await this.objects.landCards.count();
    expect(cardCount, 'Expected at least one available land project card').toBeGreaterThan(0);

    await expect(this.objects.firstCardImage).toBeVisible();
    await expect(this.objects.firstCardTitle).toContainText(/\S/);
    await expect(this.objects.firstCardPrice).toContainText(expectedPricePattern);
    await expect(this.objects.firstCardTags.first()).toContainText(expectedAreaPattern);
    await expect(this.objects.firstCardFavoriteButton).toBeVisible();
    await expect(this.objects.firstCardFavoriteButton).toHaveAttribute('aria-pressed', /^(true|false)$/);
    await expect(this.objects.firstCardViewDetailsButton).toBeVisible();
    await expect(this.objects.firstCardViewDetailsButton).toContainText(expectedViewDetailsLabel);
  }

  async searchProjects(keyword: string): Promise<void> {
    await expect(this.objects.searchInput).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await this.objects.searchInput.fill(keyword);
    await expect(this.objects.searchInput).toHaveValue(keyword);
    await this.objects.searchButton.click();
  }

  async clearSearchInput(): Promise<void> {
    await expect(this.objects.searchInput).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await this.objects.searchInput.fill('');
    await expect(this.objects.searchInput).toHaveValue('');
    await this.objects.searchButton.click();
  }

  async expectSearchResultsMatchKeyword(keyword: string, initialTotalCount: number): Promise<void> {
    const normalizedKeyword = keyword.trim().toLowerCase();

    await expect
      .poll(
        async () => {
          const currentTotal = await this.readProjectsTabCountOrNull();
          if (currentTotal === null) {
            return false;
          }
          const titles = await this.objects.landCardTitles.allInnerTexts();
          const allMatch =
            titles.length > 0 &&
            titles.every((title) => title.trim().toLowerCase().includes(normalizedKeyword));
          return currentTotal < initialTotalCount && allMatch;
        },
        {
          timeout: ASSERT_FAST_TIMEOUT,
          message: `Search for "${keyword}" should narrow the listing count below ${initialTotalCount} and show only matching land projects`,
        }
      )
      .toBeTruthy();
  }

  async expectNoResultsState(language: 'en' | 'ar'): Promise<void> {
    const expectedEmptyMessage =
      language === 'en' ? /No lands match your search/i : /لا توجد أراضٍ تطابق بحثك/;

    await expect(
      this.objects.landCards,
      'No land project cards should be displayed when criteria match nothing'
    ).toHaveCount(0, { timeout: ASSERT_FAST_TIMEOUT });
    await expect(this.objects.projectsTab).toContainText(/^0\D/, { timeout: ASSERT_FAST_TIMEOUT });
    await expect(this.objects.mainContent).toContainText(expectedEmptyMessage, {
      timeout: ASSERT_FAST_TIMEOUT,
    });
  }

  async openFilterDialog(language: 'en' | 'ar'): Promise<void> {
    const expectedDialogTitle = language === 'en' ? /Filter lands/i : /تصفية الأراضي/;
    await expect(this.objects.filterButton).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await this.objects.filterButton.click();
    await expect(this.objects.filterDialog).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.filterDialogTitle).toContainText(expectedDialogTitle);
  }

  async applyPriceFilter(minPrice: string, maxPrice: string, language: 'en' | 'ar'): Promise<void> {
    await this.openFilterDialog(language);
    await this.objects.filterPriceFromInput.fill(minPrice);
    await expect(this.objects.filterPriceFromInput).toHaveValue(minPrice);
    await this.objects.filterPriceToInput.fill(maxPrice);
    await expect(this.objects.filterPriceToInput).toHaveValue(maxPrice);
    await this.objects.filterApplyButton.click();
    await expect(this.objects.filterDialog).toBeHidden({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.filterActiveCountBadge).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.filterActiveCountBadge).toHaveText('2');
  }

  async applyAreaFilter(minArea: string, maxArea: string, language: 'en' | 'ar'): Promise<void> {
    await this.openFilterDialog(language);
    await this.objects.filterAreaFromInput.fill(minArea);
    await expect(this.objects.filterAreaFromInput).toHaveValue(minArea);
    await this.objects.filterAreaToInput.fill(maxArea);
    await expect(this.objects.filterAreaToInput).toHaveValue(maxArea);
    await this.objects.filterApplyButton.click();
    await expect(this.objects.filterDialog).toBeHidden({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.filterActiveCountBadge).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.filterActiveCountBadge).toHaveText('2');
  }

  async expectProjectsCountNarrowed(initialTotalCount: number): Promise<number> {
    let narrowedCount: number | null = null;
    await expect
      .poll(
        async () => {
          narrowedCount = await this.readProjectsTabCountOrNull();
          return narrowedCount !== null && narrowedCount > 0 && narrowedCount < initialTotalCount;
        },
        {
          timeout: ACTION_READY_TIMEOUT,
          message: `Expected filtered projects count to be between 1 and ${initialTotalCount - 1}`,
        }
      )
      .toBeTruthy();
    await expect(this.objects.firstLandCard).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    return narrowedCount!;
  }

  async clearAppliedFilters(language: 'en' | 'ar', expectedRestoredCount: number): Promise<void> {
    await this.openFilterDialog(language);
    await this.objects.filterClearButton.click();
    await expect(this.objects.filterPriceFromInput).toHaveValue('');
    await expect(this.objects.filterPriceToInput).toHaveValue('');
    await expect(this.objects.filterAreaFromInput).toHaveValue('');
    await expect(this.objects.filterAreaToInput).toHaveValue('');
    await this.objects.filterApplyButton.click();
    await expect(this.objects.filterDialog).toBeHidden({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.filterActiveCountBadge).toHaveCount(0, {
      timeout: ACTION_READY_TIMEOUT,
    });
    await expect
      .poll(async () => this.readProjectsTabCountOrNull(), { timeout: ACTION_READY_TIMEOUT })
      .toBe(expectedRestoredCount);
    await expect(this.objects.firstLandCard).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
  }

  async selectSortOption(
    option: 'mostPopular' | 'newestFirst' | 'oldestFirst' | 'priceHighToLow' | 'priceLowToHigh'
  ): Promise<void> {
    await expect(this.objects.sortButton).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await this.objects.sortButton.click();
    await expect(this.objects.sortMenu).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.sortMenuItems).toHaveCount(5);

    const targetOption =
      option === 'mostPopular'
        ? this.objects.sortOptionMostPopular
        : option === 'newestFirst'
          ? this.objects.sortOptionNewestFirst
          : option === 'oldestFirst'
            ? this.objects.sortOptionOldestFirst
            : option === 'priceHighToLow'
              ? this.objects.sortOptionPriceHighToLow
              : this.objects.sortOptionPriceLowToHigh;

    await targetOption.click();
    await expect(this.objects.sortMenu).toBeHidden({ timeout: ACTION_READY_TIMEOUT });
  }

  async expectFirstProjectTitleChanged(previousTitle: string): Promise<string> {
    let updatedTitle = previousTitle;
    await expect
      .poll(
        async () => {
          updatedTitle = (await this.objects.firstCardTitle.innerText()).trim();
          return updatedTitle;
        },
        {
          timeout: ACTION_READY_TIMEOUT,
          message: `Expected first land project title to change from "${previousTitle}" after sorting`,
        }
      )
      .not.toBe(previousTitle);
    expect(updatedTitle.length).toBeGreaterThan(0);
    return updatedTitle;
  }

  async toggleFirstProjectFavoriteAndVerifyPersistence(): Promise<void> {
    await expect(this.objects.firstCardFavoriteButton).toBeVisible({
      timeout: ACTION_READY_TIMEOUT,
    });

    // Ensure starting from non-favorited state if previously set
    const initialPressed = await this.objects.firstCardFavoriteButton.getAttribute('aria-pressed');
    if (initialPressed === 'true') {
      await this.objects.firstCardFavoriteButton.click();
      await expect(this.objects.firstCardFavoriteButton).toHaveAttribute('aria-pressed', 'false', {
        timeout: ACTION_READY_TIMEOUT,
      });
    }

    // Add to favorites and verify persisted state across reload
    await this.objects.firstCardFavoriteButton.click();
    await expect(this.objects.firstCardFavoriteButton).toHaveAttribute('aria-pressed', 'true', {
      timeout: ACTION_READY_TIMEOUT,
    });

    await this.page.reload({ waitUntil: 'load' });
    await expect(this.objects.firstLandCard).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await expect(this.objects.firstCardFavoriteButton).toHaveAttribute('aria-pressed', 'true', {
      timeout: ACTION_READY_TIMEOUT,
    });

    // Remove from favorites and verify persisted state across reload
    await this.objects.firstCardFavoriteButton.click();
    await expect(this.objects.firstCardFavoriteButton).toHaveAttribute('aria-pressed', 'false', {
      timeout: ACTION_READY_TIMEOUT,
    });

    await this.page.reload({ waitUntil: 'load' });
    await expect(this.objects.firstLandCard).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await expect(this.objects.firstCardFavoriteButton).toHaveAttribute('aria-pressed', 'false', {
      timeout: ACTION_READY_TIMEOUT,
    });
  }

  async openFirstProjectDetails(language: 'en' | 'ar'): Promise<string> {
    await expect(this.objects.firstCardTitle).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    const selectedTitle = (await this.objects.firstCardTitle.innerText()).trim();
    expect(selectedTitle.length).toBeGreaterThan(0);

    await this.objects.firstCardViewDetailsButton.click();
    await expect(this.page).toHaveURL(/\/supportedLandBooking\/project\?id=\d+/, {
      timeout: ACTION_READY_TIMEOUT,
    });
    await this.ensureApprovedEnvironment();
    await expect(this.objects.projectDetailsHeading).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await expect(this.objects.projectDetailsHeading).toContainText(selectedTitle, {
      timeout: ACTION_READY_TIMEOUT,
    });

    const expectedSectionCue = language === 'en' ? /About this project|Project units/i : /عن المشروع|وحدات المشروع/;
    await expect(this.objects.mainContent).toContainText(expectedSectionCue, {
      timeout: ACTION_READY_TIMEOUT,
    });
    return selectedTitle;
  }

  async navigateBackFromDetailsToListings(language: 'en' | 'ar'): Promise<void> {
    await this.page.goBack({ waitUntil: 'load' });
    await expect(this.page).toHaveURL(/\/supportedLandBooking(?:\?|$)/, {
      timeout: ACTION_READY_TIMEOUT,
    });
    await this.ensureApprovedEnvironment();
    await expect(this.objects.firstLandCard).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await this.expectProjectsAndInfoDisplayed(language);
  }

  async loadNextPageBatchAndVerifyPreviousRemainsIntact(): Promise<void> {
    const initialCount = await this.objects.landCards.count();
    expect(initialCount).toBeGreaterThan(0);
    const firstBatchTitle = (await this.objects.firstCardTitle.innerText()).trim();

    await expect(this.objects.loadMoreButton).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await this.objects.loadMoreButton.click();

    await expect
      .poll(async () => this.objects.landCards.count(), {
        timeout: ACTION_READY_TIMEOUT,
        message: `Expected Load More to append additional projects beyond ${initialCount}`,
      })
      .toBeGreaterThan(initialCount);

    const newBatchCard = this.objects.landCards.nth(initialCount);
    await newBatchCard.scrollIntoViewIfNeeded();
    await expect(newBatchCard).toBeVisible();
    await expect(this.objects.landCardTitleAt(initialCount)).toContainText(/\S/);

    await this.objects.firstLandCard.scrollIntoViewIfNeeded();
    await expect(this.objects.firstCardTitle).toHaveText(firstBatchTitle);
  }

  async switchToUnitsTab(): Promise<void> {
    await expect(this.objects.unitsTab).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await this.objects.unitsTab.click();
    await expect(this.objects.unitsTab).toHaveAttribute('aria-selected', 'true', {
      timeout: ACTION_READY_TIMEOUT,
    });
    await expect(this.objects.projectsTab).toHaveAttribute('aria-selected', 'false');
    await expect(this.objects.firstLandCard).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
  }

  async switchToProjectsTab(): Promise<void> {
    await expect(this.objects.projectsTab).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await this.objects.projectsTab.click();
    await expect(this.objects.projectsTab).toHaveAttribute('aria-selected', 'true', {
      timeout: ACTION_READY_TIMEOUT,
    });
    await expect(this.objects.unitsTab).toHaveAttribute('aria-selected', 'false');
    await expect(this.objects.firstLandCard).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
  }

  async expectUnitsAndInfoDisplayed(language: 'en' | 'ar'): Promise<void> {
    const expectedPricePattern =
      language === 'en' ? /^(Free|[\d,]+)$/i : /^(مجانًا|[\d,]+)$/;
    const expectedAreaPattern = language === 'en' ? /\d[\d,]*\s*m²/i : /\d[\d,]*\s*م²/;
    const expectedViewDetailsLabel = language === 'en' ? /^View Details$/i : /^عرض التفاصيل$/;

    await expect(this.objects.unitsTab).toHaveAttribute('aria-selected', 'true');
    await expect(this.objects.firstLandCard).toBeVisible({ timeout: ACTION_READY_TIMEOUT });

    const unitCount = await this.objects.landCards.count();
    expect(unitCount, 'Expected at least one available land unit card').toBeGreaterThan(0);

    await expect(this.objects.firstCardImage).toBeVisible();
    await expect(this.objects.firstCardStreet).toContainText(/\S/);
    await expect(this.objects.firstCardPrice).toContainText(expectedPricePattern);
    await expect(this.objects.firstCardTags.first()).toContainText(expectedAreaPattern);
    await expect(this.objects.firstCardFavoriteButton).toBeVisible();
    await expect(this.objects.firstCardFavoriteButton).toHaveAttribute('aria-pressed', /^(true|false)$/);
    await expect(this.objects.firstCardViewDetailsButton).toBeVisible();
    await expect(this.objects.firstCardViewDetailsButton).toContainText(expectedViewDetailsLabel);
  }
}
