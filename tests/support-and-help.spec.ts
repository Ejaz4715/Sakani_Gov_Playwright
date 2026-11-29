import { test } from '@fixtures/pages.fixture';
import { logStep } from '@helpers/LogSteps';
import { Products } from '@base-class/web-app';

test.describe('Page Not Found', () => {
  test('TC-01 Page Not Found displays its error message', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ supportPage }) => {
    await logStep('Step 01: Open a page that does not exist');
    await supportPage.openNotFound();

    await logStep('Step 02: Confirm the not-found message is displayed');
    await supportPage.expectNotFoundLoaded();
  });

  test('TC-02 Page Not Found home action returns to the home page', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ supportPage }) => {
    await logStep('Step 01: Open a page that does not exist');
    await supportPage.openNotFound();

    await logStep('Step 02: Select the home page action > Validate the home screen is displayed');
    await supportPage.returnHomeFromNotFound();
  });
});

test.describe('Terms and Conditions and Privacy Policy', () => {
  test('TC-03 Terms and Conditions and Privacy Policy content is displayed', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ supportPage }) => {
    await logStep('Step 01: Open Terms and Conditions and Privacy Policy');
    await supportPage.openTerms();

    await logStep('Step 02: Confirm the page heading and introduction are displayed');
    await supportPage.expectTermsLoaded();
  });

  test('TC-04 The table of contents navigates to the Cookies section', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ supportPage }) => {
    await logStep('Step 01: Open Terms and Conditions and Privacy Policy');
    await supportPage.openTerms();
    await supportPage.expectTermsLoaded();

    await logStep('Step 02: Select Cookies from the table of contents and validate the cookies section is displayed');
    await supportPage.navigateToCookiesSection();
  });
});

test.describe('Contact Us', () => {
  test('TC-05 Contact Us displays its available support channels', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ supportPage }) => {
    await logStep('Step 01: Open the Contact Us page');
    await supportPage.openContactUs();

    await logStep('Step 02: Confirm the support channels are displayed');
    await supportPage.expectContactLoaded();
    await supportPage.expectContactChannels();
  });

  test('TC-06 Contact Us displays page feedback controls', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ supportPage }) => {
    await logStep('Step 01: Open the Contact Us page');
    await supportPage.openContactUs();

    await logStep('Step 02: Confirm the feedback options are displayed');
    await supportPage.expectContactFeedback();
  });
});

test.describe('Help & Support', () => {
  test('TC-07 The Help & Support footer link opens the Contact Us page', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ supportPage }) => {
    await logStep('Step 01: Select Contact Us from the Help & Support footer');
    await supportPage.openHelpAndSupport();
    
    await logStep('Step 02: Confirm the presence of contact us page');
    await supportPage.confirmContactHeadingIsPresent();
  });

  test('TC-08 The Help & Support footer link displays available support channels', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ supportPage }) => {
    await logStep('Step 01: Select Contact Us from the Help & Support footer');
    await supportPage.openHelpAndSupport();

    await logStep('Step 02: Confirm the support channel directory is displayed');
    await supportPage.expectContactLoaded();
    await supportPage.expectContactChannels();
  });
});
