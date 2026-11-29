import { test, expect } from '@fixtures/pages.fixture';
import { TEST_USER } from '@data/testData';
import { Header } from '@components/Header';
import { logStep } from '@helpers/LogSteps';
import { Products } from '@base-class/web-app';

test.describe('User authentication validation', () => {
  test('TC-01 Login page renders the identity form', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ loginPage }) => {
    await logStep('Step 01: Open the login page');
    await loginPage.open();

    await logStep('Step 02: Verify the login title and identity form');
    await expect(loginPage.page).toHaveTitle(/Sakani|سكني/);
    await loginPage.expectFormRendered();
    await expect(loginPage.page.getByText(/رقم الهوية|National ID/i).first()).toBeVisible();
  });

  test('TC-02 Nafath challenge prompt opens with the submitted national ID', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ loginPage }) => {
    await logStep('Step 01: Open the login form and continue with the national ID');
    await loginPage.open();
    await loginPage.continueWithId(TEST_USER.nationalId);

    await logStep('Step 02: Confirm the Nafath approval prompt');
    const challengeNumber = await loginPage.confirmNafathModal();
    expect(challengeNumber, 'Nafath should display a challenge number').toMatch(/^\d{1,3}$/);

    await logStep('Step 03: Keep the request open for manual Nafath approval');
    await expect(loginPage.nafathPushHeading).toBeVisible();
  });

  test('TC-03 User can log out', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedPage }) => {
    const header = new Header(authenticatedPage);

    await logStep('Step 01: Log out from the authenticated session');
    await header.logout();

    await logStep('Step 02: Validate the login option is visible again');
    await expect(header.loginButton.first()).toBeVisible({ timeout: 90_000 });
  });

  test('TC-04 National ID field starts empty', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ loginPage }) => {
    await logStep('Step 01: Open the login form');
    await loginPage.open();

    await logStep('Step 02: Confirm the identifier field is empty');
    await expect(loginPage.usernameInput).toHaveValue('');
    await expect(loginPage.continueButton).toBeVisible();
  });

  test('TC-05 Login action remains available after entering the national ID', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ loginPage }) => {
    await logStep('Step 01: Open the login page');
    await loginPage.open();

    await logStep('Step 02: Enter the national ID and enable continue');
    await loginPage.enterIdentifier(TEST_USER.nationalId);
    await expect(loginPage.continueButton).toBeEnabled();
  });
});
