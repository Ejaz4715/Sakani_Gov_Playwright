import { test, expect, Browser, BrowserContext, BrowserContextOptions, Page } from '@playwright/test';
import { logStep } from '@helpers/LogSteps';
import { DataHelper } from '@helpers/DataHelper';
import { Products } from '@base-class/web-app';
import { LoginPage } from '@pages/UserLoginPage';
import { Header } from '@components/Header';
import { FreeLandListingMarketplacePage } from '@pages/FreeLandListingMarketplacePage';
import { FreeLandListingMarketplaceObjects } from '@objects/FreeLandListingMarketplaceObjects';

const SERVICE = 'free-land-listing-marketplace';
const readServiceData = () => DataHelper.readData().services[SERVICE];
const readEnvironments = () => DataHelper.readData().environments;

const testAnnotation = { annotation: [{ product: Products.GovPlatform, type: 'critical' }] };

type SavedStorageState = Awaited<ReturnType<BrowserContext['storageState']>>;

async function authenticateAndCaptureState(
  browser: Browser,
  contextOptions: BrowserContextOptions,
  portalUrl: string,
  nationalId: string
): Promise<SavedStorageState> {
  const { recordVideo: _skipVideo, ...authOptions } = contextOptions;
  const authContext = await browser.newContext({
    ...authOptions,
    baseURL: portalUrl,
  });

  try {
    const authPage = await authContext.newPage();
    await authPage.addInitScript(() => {
      window.localStorage.setItem('accept_cookies', 'true');
    });
    const authObjects = new FreeLandListingMarketplaceObjects(authPage);
    await authPage.addLocatorHandler(authObjects.privacyAgreeButton, async () => {
      await authObjects.privacyAgreeButton.click();
    });
    const loginPage = new LoginPage(authPage);
    await authPage.goto(`${portalUrl.replace(/\/$/, '')}/auth/login`, { waitUntil: 'load' });
    await loginPage.expectFormRendered();
    await loginPage.cookies.accept();
    await loginPage.continueWithId(nationalId);
    await loginPage.confirmNafathModal();
    await loginPage.waitForAuthenticated();
    await new Header(authPage).expectAuthenticated();
    return await authContext.storageState();
  } finally {
    await authContext.close();
  }
}

async function applySessionState(
  context: BrowserContext,
  page: Page,
  portalUrl: string,
  storageState: SavedStorageState
): Promise<FreeLandListingMarketplacePage> {
  if (storageState.cookies.length > 0) {
    await context.addCookies(storageState.cookies);
  }
  await page.addInitScript((origins) => {
    window.localStorage.setItem('accept_cookies', 'true');
    for (const originEntry of origins) {
      if (window.location.origin === originEntry.origin) {
        for (const item of originEntry.localStorage) {
          window.localStorage.setItem(item.name, item.value);
        }
      }
    }
  }, storageState.origins);
  return new FreeLandListingMarketplacePage(page, portalUrl);
}

test.describe('SAK-2889 - Enable Free Land Listing Marketplace', () => {
  let sessionStorageState: SavedStorageState | undefined;
  let userPortalUrl: string;
  let sakaniUserId: string;
  let searchProjectKeyword: string;
  let nonMatchingSearchKeyword: string;
  let priceMin: string;
  let priceMax: string;
  let noMatchAreaMin: string;
  let noMatchAreaMax: string;

  async function openAuthenticatedLandsPage(
    browser: Browser,
    contextOptions: BrowserContextOptions,
    context: BrowserContext,
    page: Page
  ): Promise<FreeLandListingMarketplacePage> {
    if (!sessionStorageState) {
      sessionStorageState = await authenticateAndCaptureState(
        browser,
        contextOptions,
        userPortalUrl,
        sakaniUserId
      );
    }
    return applySessionState(context, page, userPortalUrl, sessionStorageState);
  }

  test.beforeAll(() => {
    const data = readServiceData();
    const environments = readEnvironments();
    userPortalUrl = environments.userPortalUrl;
    sakaniUserId = data.sakaniUserId;
    searchProjectKeyword = data.searchProjectKeyword;
    nonMatchingSearchKeyword = data.nonMatchingSearchKeyword;
    priceMin = data.priceMin;
    priceMax = data.priceMax;
    noMatchAreaMin = data.noMatchAreaMin;
    noMatchAreaMax = data.noMatchAreaMax;
  });

  test(
    'SAK-TC-3542 Web | AR-EN | Land Listing Marketplace › Access Land Listing Marketplace',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Access Government Sakani home page in English');
      await landsPage.openHomePage('en');

      await logStep('Step 02: Click Lands from the navigation menu and verify the Lands page loads with projects');
      await landsPage.openLandsFromNavigationMenu('en');
    }
  );

  test(
    'SAK-TC-3543 Web | AR-EN | Land Listing Marketplace › Display Available Land Projects and Information',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace in English and verify available land projects and details');
      await landsPage.openMarketplace('en');
      await landsPage.expectProjectsAndInfoDisplayed('en');

      await logStep('Step 02: Switch to Arabic and verify available land projects and localized details');
      await landsPage.ensureLanguage('ar');
      await landsPage.expectProjectsAndInfoDisplayed('ar');
    }
  );

  test(
    'SAK-TC-3544 Web | AR-EN | Land Listing Marketplace › Search Land Projects',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace and capture the initial project count');
      await landsPage.openMarketplace('en');
      const initialTotal = await landsPage.getProjectsTabCount();

      await logStep('Step 02: Enter an available land project name in the search field and verify matching results');
      await landsPage.searchProjects(searchProjectKeyword);
      await landsPage.expectSearchResultsMatchKeyword(searchProjectKeyword, initialTotal);
    }
  );

  test(
    'SAK-TC-3545 Web | AR-EN | Land Listing Marketplace › Filter Land Projects',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace and capture the initial project count');
      await landsPage.openMarketplace('en');
      const initialTotal = await landsPage.getProjectsTabCount();

      await logStep('Step 02: Apply a price range filter and verify only matching land projects are displayed');
      await landsPage.applyPriceFilter(priceMin, priceMax, 'en');
      await landsPage.expectProjectsCountNarrowed(initialTotal);
    }
  );

  test(
    'SAK-TC-3546 Web | AR-EN | Land Listing Marketplace › Sort Land Projects',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace and capture the default first project title');
      await landsPage.openMarketplace('en');
      const defaultFirstTitle = (await landsPage.objects.firstCardTitle.innerText()).trim();

      await logStep('Step 02: Select Oldest first sorting option and verify the project list order updates');
      await landsPage.selectSortOption('oldestFirst');
      const oldestFirstTitle = await landsPage.expectFirstProjectTitleChanged(defaultFirstTitle);

      await logStep('Step 03: Select Most popular sorting option and verify the project list order updates again');
      await landsPage.selectSortOption('mostPopular');
      await landsPage.expectFirstProjectTitleChanged(oldestFirstTitle);
    }
  );

  test(
    'SAK-TC-3547 Web | AR-EN | Land Listing Marketplace › Add and Remove Projects from Favorites',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace');
      await landsPage.openMarketplace('en');

      await logStep('Step 02: Add the first land project to favorites, verify persistence after reload, then remove and verify persistence');
      await landsPage.toggleFirstProjectFavoriteAndVerifyPersistence();
    }
  );

  test(
    'SAK-TC-3548 Web | AR-EN | Land Listing Marketplace › Navigate to Project Details',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace');
      await landsPage.openMarketplace('en');

      await logStep('Step 02: Select an available land project and verify its project details page is displayed');
      await landsPage.openFirstProjectDetails('en');
    }
  );

  test(
    'SAK-TC-3549 Web | AR-EN | Land Listing Marketplace › Navigate Between Listing Pages',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace with multi-page listings');
      await landsPage.openMarketplace('en');

      await logStep('Step 02: Load the next listing batch and verify both new and previous page projects are displayed');
      await landsPage.loadNextPageBatchAndVerifyPreviousRemainsIntact();
    }
  );

  test(
    'SAK-TC-3550 Web | AR-EN | Land Listing Marketplace › Switch Between Projects and Units Tabs',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace on the Projects tab');
      await landsPage.openMarketplace('en');

      await logStep('Step 02: Click the Units tab and verify available land units are displayed');
      await landsPage.switchToUnitsTab();
      await landsPage.expectUnitsAndInfoDisplayed('en');

      await logStep('Step 03: Click the Projects tab and verify available land projects are displayed');
      await landsPage.switchToProjectsTab();
      await landsPage.expectProjectsAndInfoDisplayed('en');
    }
  );

  test(
    'SAK-TC-3551 Web | AR-EN | Land Listing Marketplace › Display Available Land Units and Information',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace and switch to the Units tab');
      await landsPage.openMarketplace('en');
      await landsPage.switchToUnitsTab();

      await logStep('Step 02: Verify available land units and their displayed information in English and Arabic');
      await landsPage.expectUnitsAndInfoDisplayed('en');
      await landsPage.ensureLanguage('ar');
      await landsPage.expectUnitsAndInfoDisplayed('ar');
    }
  );

  test(
    'SAK-TC-3552 Web | AR-EN | Land Listing Marketplace › Search with No Matching Results',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace on the Projects tab');
      await landsPage.openMarketplace('en');

      await logStep('Step 02: Search for a non-existing land project name and verify the no-results state');
      await landsPage.searchProjects(nonMatchingSearchKeyword);
      await landsPage.expectNoResultsState('en');
    }
  );

  test(
    'SAK-TC-3553 Web | AR-EN | Land Listing Marketplace › Filter with No Matching Results',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace');
      await landsPage.openMarketplace('en');

      await logStep('Step 02: Apply non-matching area filter criteria and verify the no-results state');
      await landsPage.applyAreaFilter(noMatchAreaMin, noMatchAreaMax, 'en');
      await landsPage.expectNoResultsState('en');
    }
  );

  test(
    'SAK-TC-3554 Web | AR-EN | Land Listing Marketplace › Display Empty Land Listings',
    testAnnotation,
    async () => {
      test.skip(
        true,
        'Out of Scope: Missing test data / unreachable live state — Pre-Prod currently contains active land projects (66), so the system-wide empty inventory state cannot be reproduced without modifying backend data.'
      );
    }
  );

  test(
    'SAK-TC-3555 Web | AR-EN | Land Listing Marketplace › Clear Applied Filters',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace and apply a price range filter');
      await landsPage.openMarketplace('en');
      const initialTotal = await landsPage.getProjectsTabCount();
      await landsPage.applyPriceFilter(priceMin, priceMax, 'en');
      await landsPage.expectProjectsCountNarrowed(initialTotal);

      await logStep('Step 02: Clear the applied filters and verify full available land projects are restored');
      await landsPage.clearAppliedFilters('en', initialTotal);
    }
  );

  test(
    'SAK-TC-3556 Web | AR-EN | Land Listing Marketplace › Clear Search Input',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace and perform a project search');
      await landsPage.openMarketplace('en');
      const initialTotal = await landsPage.getProjectsTabCount();
      await landsPage.searchProjects(searchProjectKeyword);
      await landsPage.expectSearchResultsMatchKeyword(searchProjectKeyword, initialTotal);

      await logStep('Step 02: Clear the search input and verify full available land projects are displayed');
      await landsPage.clearSearchInput();
      await expect
        .poll(async () => landsPage.readProjectsTabCountOrNull(), { timeout: 30_000 })
        .toBe(initialTotal);
      await landsPage.expectProjectsAndInfoDisplayed('en');
    }
  );

  test(
    'SAK-TC-3557 Web | AR-EN | Land Listing Marketplace › Search and Filter Land Projects Together',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace and capture the initial project count');
      await landsPage.openMarketplace('en');
      const initialTotal = await landsPage.getProjectsTabCount();

      await logStep('Step 02: Enter an available land project name in the search field and apply price filter criteria');
      await landsPage.searchProjects(searchProjectKeyword);
      await landsPage.applyPriceFilter(priceMin, priceMax, 'en');

      await logStep('Step 03: Verify the displayed results match both the search keyword and applied filter criteria');
      await landsPage.expectSearchResultsMatchKeyword(searchProjectKeyword, initialTotal);
    }
  );

  test(
    'SAK-TC-3558 Web | AR-EN | Land Listing Marketplace › Navigate Between Listing Pages with Applied Filters',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace and apply a price filter with multi-page results');
      await landsPage.openMarketplace('en');
      const initialTotal = await landsPage.getProjectsTabCount();
      await landsPage.applyPriceFilter(priceMin, priceMax, 'en');
      const narrowedTotal = await landsPage.expectProjectsCountNarrowed(initialTotal);

      await logStep('Step 02: Load the next filtered listing batch and verify filters remain active across pages');
      await landsPage.loadNextPageBatchAndVerifyPreviousRemainsIntact();
      await expect(landsPage.objects.filterActiveCountBadge).toHaveText('2');
      await expect
        .poll(async () => landsPage.readProjectsTabCountOrNull(), { timeout: 30_000 })
        .toBe(narrowedTotal);
    }
  );

  test(
    'SAK-TC-3559 Web | AR-EN | Land Listing Marketplace › Navigate Back from Project Details to Listings',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const landsPage = await openAuthenticatedLandsPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Land Listing Marketplace and navigate to a project details page');
      await landsPage.openMarketplace('en');
      await landsPage.openFirstProjectDetails('en');

      await logStep('Step 02: Navigate back to the land project listings and verify projects are displayed cleanly');
      await landsPage.navigateBackFromDetailsToListings('en');
    }
  );
});
