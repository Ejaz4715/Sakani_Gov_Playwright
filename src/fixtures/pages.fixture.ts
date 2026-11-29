import { test as base, BrowserContext, Page } from '@playwright/test';
import { HomePage } from '@pages/HomePage';
import { ServiceCataloguePage } from '@pages/ServiceCataloguePage';
import { LoginPage } from '@pages/UserLoginPage';
import { MarketplacePage } from '@pages/MarketplacePage';
import { SupportPage } from '@pages/SupportPage';
import { Header } from '@components/Header';
import { TEST_USER } from '@data/testData';

type Fixtures = {
  homePage: HomePage;
  serviceCataloguePage: ServiceCataloguePage;
  loginPage: LoginPage;
  marketplacePage: MarketplacePage;
  supportPage: SupportPage;
  header: Header;
  authenticatedPage: Page;
  authenticatedPageCompanyUser: Page;
  authenticatedSessionPage: Page;
};

type WorkerFixtures = {
  userProfileStorageState: Awaited<ReturnType<BrowserContext['storageState']>>;
};

const USER_PORTAL_URL = process.env.BASE_URL ?? 'https://pre-sakani-fe.housingapps.sa';

async function preAcceptCookies(page: Page): Promise<void> {
  await page.addInitScript(() => {
    try {
      window.localStorage.setItem('accept_cookies', 'true');
    } catch {
    }
  });
}

async function installCookieAutoDismiss(page: Page): Promise<void> {
  const shown = page
    .locator('#acceptCookiesModal.show, ngb-modal-window.cookie-modal.show')
    .first();
  await page.addLocatorHandler(
    shown,
    async () => {
      const accept = page.getByRole('button', {
        name: /قبول (كل )?ملفات تعريف الارتباط|Accept (all )?cookies/i,
      });
      const count = await accept.count();
      for (let i = 0; i < count; i++) {
        const btn = accept.nth(i);
        if (await btn.isVisible().catch(() => false)) {
          await btn.click({ timeout: 5000 }).catch(() => {});
          break;
        }
      }
    },
    { noWaitAfter: true },
  );
}

async function installPrivacyPolicyAutoDismiss(page: Page): Promise<void> {
  const accept = page.getByRole('button', { name: /موافقة واستمرار|Agree and continue/i });
  await page.addLocatorHandler(accept, async () => {
    await accept.first().click().catch(() => {});
  });
}

async function installCoachMarkAutoDismiss(page: Page): Promise<void> {
  const coachMark = page
    .locator('ngb-tooltip-window, [class*="coach"], [class*="onboarding"]')
    .filter({ hasText: /Find more Sakani products|منتجات سكني/i })
    .first();

  await page.addLocatorHandler(
    coachMark,
    async () => {
      await coachMark
        .locator('button, [class*="close"], svg')
        .first()
        .click({ timeout: 3000 })
        .catch(() => {});
    },
    { noWaitAfter: true },
  );
}

async function preparePage(page: Page): Promise<void> {
  await preAcceptCookies(page);
  await installCookieAutoDismiss(page);
  await installPrivacyPolicyAutoDismiss(page);
  await installCoachMarkAutoDismiss(page);
}

async function dismissEligibilityPopup(page: Page): Promise<void> {
  const eligibilityPopup = page.getByRole('paragraph').filter({ hasText: 'Application Pending' });
  if (await eligibilityPopup.isVisible()) {
    await page.getByRole('button', { name: 'Cancel' }).click();
  }
}

export const test = base.extend<Fixtures, WorkerFixtures>({
  userProfileStorageState: [
    async ({ browser }, use) => {
      const storageState = await (async () => {
        const context = await browser.newContext({
          baseURL: USER_PORTAL_URL,
          locale: 'ar-SA',
          timezoneId: 'Asia/Riyadh',
          viewport: null,
          ignoreHTTPSErrors: true,
          permissions: ['geolocation', 'local-network-access'],
          geolocation: { latitude: 21.5424, longitude: 39.198 },
        });

        try {
          const page = await context.newPage();
          await preparePage(page);
          await new LoginPage(page).login(TEST_USER.nationalId);
          await new Header(page).expectAuthenticated();
          await page.waitForTimeout(3000);
          await dismissEligibilityPopup(page);
          return await context.storageState();
        } finally {
          await context.close();
        }
      })();

      await use(storageState);
    },
    { scope: 'worker', timeout: 300_000 },
  ],

  page: async ({ page }, use) => {
    await preparePage(page);
    await use(page);
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  serviceCataloguePage: async ({ page }, use) => {
    await use(new ServiceCataloguePage(page));
  },
  loginPage: async ({ page }: { page: Page }, use: (value: LoginPage) => Promise<void>) => {
    await use(new LoginPage(page));
  },
  marketplacePage: async ({ page }, use) => {
    await use(new MarketplacePage(page));
  },
  supportPage: async ({ page }, use) => {
    await use(new SupportPage(page));
  },

  header: async ({ page }, use) => {
    await use(new Header(page));
  },

  authenticatedPage: async ({ page }, use) => {
    const login = new LoginPage(page);
    await login.login(TEST_USER.nationalId);
    await new Header(page).expectAuthenticated();
    await page.waitForTimeout(3000);
    await dismissEligibilityPopup(page);
    await use(page);
  },

  authenticatedPageCompanyUser: async ({ page }, use) => {
    const login = new LoginPage(page);
    await login.login(TEST_USER.companyUserId);
    await new Header(page).expectAuthenticated();
    await page.waitForTimeout(3000);
    await dismissEligibilityPopup(page);
    await use(page);
  },

  authenticatedSessionPage: async ({ browser, userProfileStorageState }, use) => {
    const context = await browser.newContext({
      baseURL: USER_PORTAL_URL,
      storageState: userProfileStorageState,
      locale: 'ar-SA',
      timezoneId: 'Asia/Riyadh',
      viewport: null,
      ignoreHTTPSErrors: true,
      permissions: ['geolocation', 'local-network-access'],
      geolocation: { latitude: 21.5424, longitude: 39.198 },
    });

    try {
      const page = await context.newPage();
      await preparePage(page);
      await page.goto('/', { waitUntil: 'commit' });
      await new Header(page).expectAuthenticated();
      await dismissEligibilityPopup(page);
      await use(page);
    } finally {
      await context.close();
    }
  },
  
});

export { expect } from '@playwright/test';
