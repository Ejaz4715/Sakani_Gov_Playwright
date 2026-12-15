import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class FreeLandListingMarketplaceObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get htmlRoot(): Locator {
    return this.page.locator('//html');
  }

  get privacyAgreeButton(): Locator {
    return this.page
      .locator("//button[normalize-space(.)='موافقة واستمرار' or normalize-space(.)='Agree and continue']")
      .first();
  }

  // Header & Navigation
  get languageToggleButton(): Locator {
    return this.page
      .locator("//button[@aria-label='تبديل اللغة' or @aria-label='Switch language']")
      .first();
  }

  get headerNavLandsEntry(): Locator {
    return this.page
      .locator(
        "//header//a[contains(@href,'supportedLandBooking') or normalize-space(.)='Lands' or normalize-space(.)='الأراضي'] | //header//button[normalize-space(.)='Lands' or normalize-space(.)='الأراضي'] | //header//*[@role='menuitem'][normalize-space(.)='Lands' or normalize-space(.)='الأراضي']"
      )
      .first();
  }

  get headerServicesMenuButton(): Locator {
    return this.page
      .locator(
        "//header//button[contains(@class,'dgaui_headerMenuItem') and (normalize-space(.)='Services' or normalize-space(.)='الخدمات')]"
      )
      .first();
  }

  get headerDropdownLandsEntry(): Locator {
    return this.page
      .locator(
        "//div[@role='menu']//div[@role='menuitem'][normalize-space(.)='Lands' or normalize-space(.)='الأراضي']"
      )
      .first();
  }

  // Page Header & Tabs
  get pageHeading(): Locator {
    return this.page.locator('//main//header//h1').first();
  }

  get breadcrumbItems(): Locator {
    return this.page.locator("//main//div[@aria-label='Breadcrumb']//span[contains(@class,'dgaui_breadcrumbItem')]");
  }

  get projectsTab(): Locator {
    return this.page.locator("xpath=(//main//*[@role='tab'])[1]");
  }

  get unitsTab(): Locator {
    return this.page.locator("xpath=(//main//*[@role='tab'])[2]");
  }

  // Toolbar: Search, Filter, Sort
  get searchInput(): Locator {
    return this.page.locator("//main//*[@role='search']//input").first();
  }

  get searchButton(): Locator {
    return this.page
      .locator("//main//*[@role='search']/ancestor::div[.//button][1]//button")
      .first();
  }

  get filterButton(): Locator {
    return this.page.locator(
      "xpath=(//main//div[contains(@class,'LandsView') and contains(@class,'__toolbar')]//button[not(ancestor::div[contains(@class,'SearchBar')])])[1]"
    );
  }

  get filterActiveCountBadge(): Locator {
    return this.filterButton.locator("xpath=.//div[contains(@class,'dgaui_tag')]").first();
  }

  get sortButton(): Locator {
    return this.page.locator(
      "xpath=(//main//div[contains(@class,'LandsView') and contains(@class,'__toolbar')]//button[not(ancestor::div[contains(@class,'SearchBar')])])[2]"
    );
  }

  get sortMenu(): Locator {
    return this.page.locator("//div[@role='menu' and contains(@class,'slide-bottom')]").first();
  }

  get sortMenuItems(): Locator {
    return this.sortMenu.locator("xpath=.//div[@role='menuitem']");
  }

  get sortOptionMostPopular(): Locator {
    return this.sortMenu.locator("xpath=(.//div[@role='menuitem'])[1]");
  }

  get sortOptionNewestFirst(): Locator {
    return this.sortMenu.locator("xpath=(.//div[@role='menuitem'])[2]");
  }

  get sortOptionOldestFirst(): Locator {
    return this.sortMenu.locator("xpath=(.//div[@role='menuitem'])[3]");
  }

  get sortOptionPriceHighToLow(): Locator {
    return this.sortMenu.locator("xpath=(.//div[@role='menuitem'])[4]");
  }

  get sortOptionPriceLowToHigh(): Locator {
    return this.sortMenu.locator("xpath=(.//div[@role='menuitem'])[5]");
  }

  // Filter Modal Dialog
  get filterDialog(): Locator {
    return this.page.locator("//div[@role='dialog' and @aria-modal='true']").first();
  }

  get filterDialogTitle(): Locator {
    return this.filterDialog.locator("xpath=.//*[@id='dgaui_modalTitle']").first();
  }

  get filterDialogCloseButton(): Locator {
    return this.filterDialog.locator("xpath=.//div[contains(@class,'dgaui_modalClose')]").first();
  }

  get filterRegionInput(): Locator {
    return this.filterDialog.locator("xpath=(.//div[@role='combobox']//input)[1]");
  }

  get filterCityInput(): Locator {
    return this.filterDialog.locator("xpath=(.//div[@role='combobox']//input)[2]");
  }

  get filterPriceFromInput(): Locator {
    return this.filterDialog.locator("xpath=(.//fieldset[1]//input)[1]");
  }

  get filterPriceToInput(): Locator {
    return this.filterDialog.locator("xpath=(.//fieldset[1]//input)[2]");
  }

  get filterAreaFromInput(): Locator {
    return this.filterDialog.locator("xpath=(.//fieldset[2]//input)[1]");
  }

  get filterAreaToInput(): Locator {
    return this.filterDialog.locator("xpath=(.//fieldset[2]//input)[2]");
  }

  get filterClearButton(): Locator {
    return this.filterDialog
      .locator("xpath=.//div[contains(@class,'dgaui_modalHeaderFooterStart')]//button")
      .first();
  }

  get filterApplyButton(): Locator {
    return this.filterDialog
      .locator("xpath=.//div[contains(@class,'dgaui_modalHeaderFooterEnd')]//button")
      .first();
  }

  // Land Cards Grid & Pagination
  get landCards(): Locator {
    return this.page.locator('//main//article');
  }

  get firstLandCard(): Locator {
    return this.page.locator('xpath=(//main//article)[1]');
  }

  get landCardTitles(): Locator {
    return this.page.locator('//main//article//h3');
  }

  landCardTitleAt(index: number): Locator {
    return this.landCards.nth(index).locator('xpath=.//h3').first();
  }

  get firstCardImage(): Locator {
    return this.firstLandCard.locator('xpath=.//img').first();
  }

  get firstCardTitle(): Locator {
    return this.firstLandCard.locator('xpath=.//h3').first();
  }

  get firstCardStreet(): Locator {
    return this.firstLandCard.locator("xpath=.//p[contains(@class,'__street')]").first();
  }

  get firstCardPrice(): Locator {
    return this.firstLandCard.locator("xpath=.//p[contains(@class,'__price')]").first();
  }

  get firstCardTags(): Locator {
    return this.firstLandCard.locator("xpath=.//div[contains(@class,'dgaui_tag')]");
  }

  get firstCardFavoriteButton(): Locator {
    return this.firstLandCard.locator('xpath=.//button[@aria-pressed]').first();
  }

  get firstCardViewDetailsButton(): Locator {
    return this.firstLandCard.locator("xpath=.//div[contains(@class,'__action')]//button").first();
  }

  get loadMoreButton(): Locator {
    return this.page.locator("//main//div[contains(@class,'ActionRow')]//button").first();
  }

  get mainContent(): Locator {
    return this.page.locator('//main').first();
  }

  // Project Details Page (/supportedLandBooking/project?id=...)
  get projectDetailsHeading(): Locator {
    return this.page.locator('//main//h1').first();
  }

  get projectDetailsFavoriteButton(): Locator {
    return this.page.locator("//main//button[@aria-label='Add to favorites' or @aria-label='Remove from favorites' or @aria-label='إضافة إلى المفضلة' or @aria-label='إزالة من المفضلة']").first();
  }

  get projectDetailsActionButtons(): Locator {
    return this.page.locator('//main//button');
  }
}
