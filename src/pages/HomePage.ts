import { Page, Locator, expect } from '@playwright/test';
import { BasePage, APP_READY_TIMEOUT } from './BasePage';
import { CookieConsent } from './components/CookieConsent';
import { Header } from './components/Header';
import { HomeObjects } from '@objects/HomeObjects';

const LANDING_PAGE_TIMEOUT = 30_000;

/**
 * Marketing home page (server-rendered Rails, not the Angular app).
 *
 * Hosts the hero search with four product tabs, the personalised-services
 * selector, the Khuzam destination panel, a best-selling carousel and an
 * embedded deferred-subsidy iframe.
 */
export class HomePage extends BasePage {
  protected readonly path = '/';

  readonly cookies: CookieConsent;
  readonly header: Header;
  readonly homeObjects: HomeObjects;

  constructor(page: Page) {
    super(page);
    this.cookies = new CookieConsent(page);
    this.header = new Header(page);
    this.homeObjects = new HomeObjects(page);
  }

  get heroHeading(): Locator { return this.homeObjects.heroHeading; }
  get citySearchInput(): Locator { return this.homeObjects.citySearchInput; }
  get searchSubmit(): Locator { return this.homeObjects.searchSubmit; }
  get aiSearchButton(): Locator { return this.homeObjects.aiSearchButton; }
  get tabOffplan(): Locator { return this.homeObjects.tabOffplan; }
  get tabReadyUnits(): Locator { return this.homeObjects.tabReadyUnits; }
  get tabRentalUnits(): Locator { return this.homeObjects.tabRentalUnits; }
  get unitTypeFilter(): Locator { return this.homeObjects.unitTypeFilter; }
  get priceRangeFilter(): Locator { return this.homeObjects.priceRangeFilter; }
  get roomsFilter(): Locator { return this.homeObjects.roomsFilter; }

  async open(): Promise<void> {
    await this.gotoUntilReady(this.homeObjects.heroHeading);
    await this.cookies.accept();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveTitle(/سكني|Sakani/);
    await expect(this.homeObjects.heroHeading).toBeVisible({ timeout: APP_READY_TIMEOUT });
  }

  async openResponsive(): Promise<void> {
    await this.gotoUntilReady(this.homeObjects.heroHeading);
    await this.cookies.accept();
  }

  async expectLoadedResponsive(): Promise<void> {
    await expect(this.page).toHaveTitle(/سكني|Sakani/);
    await expect(this.homeObjects.heroHeading).toBeVisible({ timeout: APP_READY_TIMEOUT });
  }

  async goToLogin(): Promise<void> {
    await this.header.loginButton.first().click();
    await this.page.waitForURL(/\/app\/authentication\/login/, { waitUntil: 'commit' });
  }

  async expectHeroContentAndCarousel(): Promise<void> {
    await Promise.all([
      expect(this.homeObjects.heroImage).toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
      expect(this.homeObjects.heroHeading).toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
      expect(this.homeObjects.heroDescription).toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
      expect(this.homeObjects.heroExploreButton).toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
      expect(this.homeObjects.platformOverviewHeading).toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
    ]);
    await expect(this.homeObjects.heroCarouselDots.first()).toBeVisible({ timeout: 15_000 });
  }

  async expectPlatformStatistics(): Promise<void> {
    await Promise.all([
      expect(this.homeObjects.userStatistic).toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
      expect(this.homeObjects.unitStatistic).toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
      expect(this.homeObjects.householdStatistic).toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
    ]);
  }

  async expectServiceCardsAndActions(expectedCount: number): Promise<void> {
    await expect(this.homeObjects.servicesHeading).toBeVisible({ timeout: LANDING_PAGE_TIMEOUT });
    const cards = this.homeObjects.serviceCards;
    await expect(cards).toHaveCount(expectedCount, { timeout: 30_000 });

    for (let index = 0; index < expectedCount; index++) {
      const card = cards.nth(index);
      await Promise.all([
        expect(card.getByRole('button', { name: /View Details|عرض التفاصيل/i })).toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
        expect(card.getByRole('button', { name: /Start service|ابدأ الخدمة/i })).toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
      ]);
    }
  }

  async openServicesCatalogue(): Promise<void> {
    await this.homeObjects.viewAllServicesButton.click();
    await this.waitForServicesCatalogue();
  }

  async exploreServicesCatalogue(): Promise<void> {
    await this.homeObjects.heroExploreButton.click();
    await this.waitForServicesCatalogue();
  }

  private async waitForServicesCatalogue(): Promise<void> {
    await this.page.waitForURL(/\/services\/service-catalog(?:[?#]|$)/, {
      waitUntil: 'commit',
      timeout: 90_000,
    });
  }

  async openServiceDetails(serviceName: RegExp): Promise<void> {
    const viewDetailsButton = this.homeObjects
      .serviceCard(serviceName)
      .getByRole('button', { name: /View Details|عرض التفاصيل/i });
    await viewDetailsButton.click();
    await this.page.waitForURL(/\/services\/service-catalog\/[^/?#]+/, {
      waitUntil: 'commit',
      timeout: 90_000,
    });
  }

  async startServiceAsGuest(serviceName: RegExp): Promise<void> {
    const startButton = this.homeObjects
      .serviceCard(serviceName)
      .getByRole('button', { name: /Start service|ابدأ الخدمة/i });
    await startButton.click();
    await this.page.waitForURL(/\/auth\/login(?:[?#]|$)/, {
      waitUntil: 'commit',
      timeout: 90_000,
    });
    expect(new URL(this.page.url()).searchParams.get('next')).toBe('/eligibility');
  }

  async startServiceAsAuthenticatedUser(serviceName: RegExp): Promise<void> {
    const startButton = this.homeObjects
      .serviceCard(serviceName)
      .getByRole('button', { name: /Start service|ابدأ الخدمة/i });
    await startButton.click();
    await this.page.waitForURL(
      (url) => /eligibility/i.test(url.pathname) && !/\/auth\/login/i.test(url.pathname),
      { waitUntil: 'commit', timeout: 90_000 },
    );
    await expect(this.homeObjects.eligibilityServiceHeading).toBeVisible({
      timeout: LANDING_PAGE_TIMEOUT,
    });
  }

  async expectGuestNavigation(): Promise<void> {
    await Promise.all([
      expect(this.homeObjects.guestLoginButton).toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
      expect(this.homeObjects.guestServicesMenuButton).toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
      expect(this.homeObjects.guestHelpMenuButton).toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
    ]);
  }

  async expectFooterSections(): Promise<void> {
    const footer = this.homeObjects.footer;
    await Promise.all([
      expect(footer.getByRole('heading', { name: /Help and support|المساعدة والدعم/i }))
        .toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
      expect(footer.getByRole('heading', { name: /Contact us|تواصل معنا/i }))
        .toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
      expect(footer.getByRole('heading', { name: /Accessibility Tools|أدوات إمكانية الوصول/i }))
        .toBeVisible({ timeout: LANDING_PAGE_TIMEOUT }),
    ]);
  }

  async openFooterDestination(destination: 'terms' | 'regulations' | 'contact'): Promise<void> {
    const paths = {
      terms: /\/terms(?:[?#]|$)/,
      regulations: /\/housing-subsidy-policy(?:[?#]|$)/,
      contact: /\/support-and-help\/contact-us(?:[?#]|$)/,
    };
    await this.homeObjects.footerLink(destination).click();
    await this.page.waitForURL(paths[destination], { waitUntil: 'commit', timeout: 90_000 });
  }

  /** A persona chip in the "Services tailored for you" selector. */
  persona(name: 'Broker' | 'Developer' | 'Self-Build' | 'Buyer' | 'Tenant'): Locator {
    return this.homeObjects.persona(name);
  }

  /** Select a hero product tab and confirm it became the active one. */
  async selectHeroTab(tab: Locator): Promise<void> {
    await tab.click({ force: true });
    await expect(tab).toHaveClass(/active|selected/, { timeout: 15_000 });
  }

  /**
   * Submit the hero search. The marketing page hands off to the Angular
   * marketplace, so the wait is on the route change rather than on any element.
   */
  async submitSearch(): Promise<void> {
    await this.searchSubmit.click({ force: true });
    await this.page.waitForURL(/\/app\/marketplace/, {
      waitUntil: 'commit',
      timeout: 90_000,
    });
  }
}
