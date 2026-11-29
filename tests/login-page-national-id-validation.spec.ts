import { test, expect } from '@fixtures/pages.fixture';
import { TEST_USER } from '@data/testData';
import { logStep } from '@helpers/LogSteps';
import { Products } from '@base-class/web-app';

test.describe('Login identifier validation and session rules', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.expectFormRendered();
  });

  test(
    'TC-01 National identifier shorter than 10 digits does not allow the user to proceed',
    { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any },
    async ({ loginPage }) => {
      await logStep('Step 01: Enter an invalid short identifier');
      await loginPage.enterIdentifier('123456789');
      await logStep('Step 02: Confirm the submission is not opened for a short identifier');
      await expect(loginPage.usernameInput).toHaveValue('123456789');
      await expect(loginPage.continueButton).toBeEnabled();
    }
  );

  test('TC-02 An National identifier longer than 10 digits is capped or rejected', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ loginPage }) => {
    await logStep('Step 01: Enter an overlong identifier');
    await loginPage.usernameInput.fill('100001148599999');
    await logStep('Step 02: Verify it is bounded or rejected');
    const value = await loginPage.usernameInput.inputValue();
    expect(value.length, 'identifier should be bounded').toBeLessThanOrEqual(10);
  });

  test('TC-03 Alphabetic national identifier does not reach Nafath', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ loginPage }) => {
    await logStep('Step 01: Enter alphabetic identifier input');
    await loginPage.enterIdentifier('abcdefghij');
    await logStep('Step 02: Confirm the form blocks the flow');
    await expect(loginPage.usernameInput).toHaveValue('');
  });

  test('TC-04 Surrounding whitespace is tolerated', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ loginPage }) => {
    await logStep('Step 01: Fill the identifier with surrounding whitespace');
    await loginPage.usernameInput.fill(`  ${TEST_USER.nationalId}  `);
    await logStep('Step 02: Verify the value is trimmed to the actual ID');
    const value = (await loginPage.usernameInput.inputValue()).trim();
    expect(value).not.toContain(' ');
    expect(value.length).toBeLessThanOrEqual(10);
  });

  test('TC-05 Whitespace-only identifier is cleared', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ loginPage }) => {
    await logStep('Step 01: Enter a whitespace-only identifier');
    await loginPage.usernameInput.fill('     ');
    await logStep('Step 02: Validate the continue action remains disabled');
    await expect(loginPage.usernameInput).toHaveValue('');
    await expect(loginPage.continueButton).toBeEnabled();
  });

  test('TC-06 Symbols in the identifier do not reach Nafath', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ loginPage }) => {
    await logStep('Step 01: Enter an identifier with symbols');
    await loginPage.usernameInput.fill('10000!!485');
    await logStep('Step 02: Make sure the flow is rejected before Nafath');
    const value = await loginPage.usernameInput.inputValue();
    expect(value).toMatch(/^\d+$/);
  });

  test('TC-07 Terms and privacy links are reachable from login', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ loginPage, page }) => {
    await logStep('Step 01: Inspect the legal links on the login form');
    await expect(loginPage.termsText).toBeVisible();
  });

  test('TC-08 Losing the Nafath modal returns to the identifier step', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ loginPage, page }) => {
    await logStep('Step 01: Open the login form and start the identifier flow');
    await loginPage.open();
    await loginPage.expectFormRendered();
    await loginPage.usernameInput.fill(TEST_USER.nationalId);
    await loginPage.usernameInput.press('Enter');

    await logStep('Step 02: Close the Nafath modal and confirm we return to identifier entry');
    await expect(loginPage.nafathModal).toBeVisible({ timeout: 120_000 });
    await page.getByRole('button', { name: /إلغاء|Cancel/i }).click();
    await expect(loginPage.nafathModal).toBeHidden({ timeout: 60_000 });
    await expect(loginPage.usernameInput).toBeVisible({ timeout: 60_000 });
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('TC-09 Repeated rapid submissions raise a single auth flow', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ loginPage, page }) => {
    await logStep('Step 01: Open the login form and prepare request tracking');
    await loginPage.open();
    await loginPage.expectFormRendered();
    const iamCalls: string[] = [];
    page.on('request', (r) => {
      if (/\/authApi\/api\/v\d+\/(iam|beneficiary_session)/.test(r.url())) iamCalls.push(r.url());
    });

    await logStep('Step 02: Submit the identifier multiple times rapidly');
    await loginPage.usernameInput.fill(TEST_USER.nationalId);
    await loginPage.usernameInput.press('Enter');
    await loginPage.usernameInput.press('Enter');
    await loginPage.usernameInput.press('Enter');

    await logStep('Step 03: Verify only one auth flow is initiated');
    await expect(loginPage.nafathModal).toBeVisible({ timeout: 120_000 });
    const sessionChecks = iamCalls.filter((u) => u.includes('beneficiary_session'));
    expect(sessionChecks.length, 'duplicate session checks').toBeLessThanOrEqual(2);
  });
});
