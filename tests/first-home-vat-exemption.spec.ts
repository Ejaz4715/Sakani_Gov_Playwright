import { test, Browser, BrowserContext, BrowserContextOptions, Page } from '@playwright/test';
import { logStep } from '@helpers/LogSteps';
import { DataHelper } from '@helpers/DataHelper';
import { Products } from '@base-class/web-app';
import { LoginPage } from '@pages/UserLoginPage';
import { Header } from '@components/Header';
import { FirstHomeVatExemptionPage } from '@pages/FirstHomeVatExemptionPage';
import { FirstHomeVatExemptionObjects } from '@objects/FirstHomeVatExemptionObjects';

const SERVICE = 'first-home-vat-exemption';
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
    const authObjects = new FirstHomeVatExemptionObjects(authPage);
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
): Promise<FirstHomeVatExemptionPage> {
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
  return new FirstHomeVatExemptionPage(page, portalUrl);
}

test.describe('SAK-2313 - Enable First Home VAT Exemption Certificate Service', () => {
  let sessionStorageState: SavedStorageState | undefined;
  let eligibleStorageState: SavedStorageState | undefined;
  let nonEligibleStorageState: SavedStorageState | undefined;
  let userPortalUrl: string;
  let sakaniUserId: string;
  let nonEligibleUserId: string;
  let eligibleUserId: string;
  let certificateNumber: string;
  let nonExistentCertificateNumber: string;
  let monthlyIncome: string;
  let updatedEmail: string;

  async function openPrimaryVatPage(
    browser: Browser,
    contextOptions: BrowserContextOptions,
    context: BrowserContext,
    page: Page
  ): Promise<FirstHomeVatExemptionPage> {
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

  async function openEligibleVatPage(
    browser: Browser,
    contextOptions: BrowserContextOptions,
    context: BrowserContext,
    page: Page
  ): Promise<FirstHomeVatExemptionPage> {
    if (!eligibleStorageState) {
      eligibleStorageState = await authenticateAndCaptureState(
        browser,
        contextOptions,
        userPortalUrl,
        eligibleUserId
      );
    }
    return applySessionState(context, page, userPortalUrl, eligibleStorageState);
  }

  async function openNonEligibleVatPage(
    browser: Browser,
    contextOptions: BrowserContextOptions,
    context: BrowserContext,
    page: Page
  ): Promise<FirstHomeVatExemptionPage> {
    if (!nonEligibleStorageState) {
      nonEligibleStorageState = await authenticateAndCaptureState(
        browser,
        contextOptions,
        userPortalUrl,
        nonEligibleUserId
      );
    }
    return applySessionState(context, page, userPortalUrl, nonEligibleStorageState);
  }

  test.beforeAll(() => {
    const data = readServiceData();
    const environments = readEnvironments();
    userPortalUrl = environments.userPortalUrl;
    sakaniUserId = data.sakaniUserId;
    nonEligibleUserId = data.nonEligibleUserId;
    eligibleUserId = data.eligibleUserId;
    certificateNumber = data.certificateNumber;
    nonExistentCertificateNumber = data.nonExistentCertificateNumber;
    monthlyIncome = data.monthlyIncome;
    updatedEmail = data.updatedEmail;
  });

  test(
    'SAK-TC-3389 Web-EN-Verify that the user can access the VAT Exemption service from the Profile tab',
    testAnnotation,
    async () => {
      test.skip(
        true,
        'Out of Scope: Unreachable UI entry point — Government Sakani Profile menu only exposes My Information, Favorites, and Bookings; VAT Exemption is accessed from Services Catalog.'
      );
    }
  );

  test(
    'SAK-TC-3390 Web-AR-Verify that the user can access the VAT Exemption service from the Profile tab',
    testAnnotation,
    async () => {
      test.skip(
        true,
        'Out of Scope: Unreachable UI entry point — Government Sakani Profile menu only exposes My Information, Favorites, and Bookings; VAT Exemption is accessed from Services Catalog.'
      );
    }
  );

  test(
    'SAK-TC-3391 Web-EN-Verify that the user can access the VAT Exemption service from the Services tab',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open the Services page in English');
      await vatPage.openServicesCatalog('en');

      await logStep('Step 02: Locate First Home VAT Exemption and open the service page');
      await vatPage.openVatExemptionFromServices('en');
    }
  );

  test(
    'SAK-TC-3392 Web-AR-Verify that the user can access the VAT Exemption service from the Services tab',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open the Services page in Arabic');
      await vatPage.openServicesCatalog('ar');

      await logStep('Step 02: Locate First Home VAT Exemption and open the service page');
      await vatPage.openVatExemptionFromServices('ar');
    }
  );

  test(
    'SAK-TC-3393 Web-EN-Verify that the service displays the Certificate Status and "Checked On" date',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open the VAT Exemption service page in English');
      await vatPage.openVatExemptionHub('en');

      await logStep('Step 02: Open Exemption Certificate and verify Certificate Status and Checked On date');
      await vatPage.openExemptionCertificateSection('en');
      await vatPage.expectCertificateStatusAndCheckedOnDisplayed('en');
    }
  );

  test(
    'SAK-TC-3394 Web-AR-Verify that the service displays the Certificate Status and "Checked On" date',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open the VAT Exemption service page in Arabic');
      await vatPage.openVatExemptionHub('ar');

      await logStep('Step 02: Open Exemption Certificate and verify Certificate Status and Checked On date');
      await vatPage.openExemptionCertificateSection('ar');
      await vatPage.expectCertificateStatusAndCheckedOnDisplayed('ar');
    }
  );

  test(
    'SAK-TC-3395 Web-EN-Verify the "Request Exemption" tab is displayed',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open the VAT Exemption service page in English and verify Request Exemption option');
      await vatPage.openVatExemptionHub('en');

      await logStep('Step 02: Open Exemption Certificate and launch the Request Exemption form');
      await vatPage.openExemptionCertificateSection('en');
      await vatPage.openRequestExemptionForm('en');
    }
  );

  test(
    'SAK-TC-3396 Web-AR-Verify the "Request Exemption" tab is displayed',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open the VAT Exemption service page in Arabic and verify Request Exemption option');
      await vatPage.openVatExemptionHub('ar');

      await logStep('Step 02: Open Exemption Certificate and launch the Request Exemption form');
      await vatPage.openExemptionCertificateSection('ar');
      await vatPage.openRequestExemptionForm('ar');
    }
  );

  test(
    'SAK-TC-3397 Web-EN-Verify the "Inquire" tab is displayed',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open the VAT Exemption service page in English and verify Inquiry option');
      await vatPage.openVatExemptionHub('en');

      await logStep('Step 02: Open Certificate Inquiry and verify inquiry inputs and Check button');
      await vatPage.openCertificateInquirySection('en');
      await vatPage.expectInquiryFormDisplayed('en');
    }
  );

  test(
    'SAK-TC-3398 Web-AR-Verify the "Inquire" tab is displayed',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open the VAT Exemption service page in Arabic and verify Inquiry option');
      await vatPage.openVatExemptionHub('ar');

      await logStep('Step 02: Open Certificate Inquiry and verify inquiry inputs and Check button');
      await vatPage.openCertificateInquirySection('ar');
      await vatPage.expectInquiryFormDisplayed('ar');
    }
  );

  test(
    'SAK-TC-3399 Web-EN-Verify that user details (Name, NIN, Phone Number, DOB) are auto-fetched and non-editable for first-time users',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Navigate to VAT Exemption Request form in English');
      await vatPage.openVatExemptionHub('en');
      await vatPage.openExemptionCertificateSection('en');
      await vatPage.openRequestExemptionForm('en');

      await logStep('Step 02: Verify Name, National ID, Phone Number, and Date of Birth are auto-fetched and read-only');
      await vatPage.expectAutoFetchedNonEditableUserDetails('en', sakaniUserId);
    }
  );

  test(
    'SAK-TC-3400 Web-AR-Verify that user details (Name, NIN, Phone Number, DOB) are auto-fetched and non-editable for first-time users',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Navigate to VAT Exemption Request form in Arabic');
      await vatPage.openVatExemptionHub('ar');
      await vatPage.openExemptionCertificateSection('ar');
      await vatPage.openRequestExemptionForm('ar');

      await logStep('Step 02: Verify Name, National ID, Phone Number, and Date of Birth are auto-fetched and read-only');
      await vatPage.expectAutoFetchedNonEditableUserDetails('ar', sakaniUserId);
    }
  );

  test(
    'SAK-TC-3401 Web-EN-Verify Email and Monthly Income fields behavior (fetched from system but editable; user can add if missing)',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open Request Exemption Step 1 in English');
      await vatPage.openVatExemptionHub('en');
      await vatPage.openExemptionCertificateSection('en');
      await vatPage.openRequestExemptionForm('en');

      await logStep('Step 02: Verify Email is pre-filled and both Email and Monthly Income fields are editable');
      await vatPage.expectEmailAndMonthlyIncomeEditable(updatedEmail, monthlyIncome);
    }
  );

  test(
    'SAK-TC-3402 Web-AR-Verify Email and Monthly Income fields behavior (fetched from system but editable; user can add if missing)',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open Request Exemption Step 1 in Arabic');
      await vatPage.openVatExemptionHub('ar');
      await vatPage.openExemptionCertificateSection('ar');
      await vatPage.openRequestExemptionForm('ar');

      await logStep('Step 02: Verify Email is pre-filled and both Email and Monthly Income fields are editable');
      await vatPage.expectEmailAndMonthlyIncomeEditable(updatedEmail, monthlyIncome);
    }
  );

  test(
    'SAK-TC-3403 Web-EN-Verify that Email and Monthly Income fields are empty and user can manually enter data when the system has no stored values',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const eligibleVatPage = await openEligibleVatPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open Request Exemption Step 1 in English for the eligible user');
      await eligibleVatPage.openVatExemptionHub('en');
      await eligibleVatPage.openExemptionCertificateSection('en');
      await eligibleVatPage.openRequestExemptionForm('en');

      await logStep('Step 02: Verify empty Email and Monthly Income fields accept manual data entry');
      await eligibleVatPage.expectManualEntryForEmptyEmailAndMonthlyIncome(updatedEmail, monthlyIncome);
    }
  );

  test(
    'SAK-TC-3404 Web-AR-Verify that Email and Monthly Income fields are empty and user can manually enter data when the system has no stored values',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const eligibleVatPage = await openEligibleVatPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open Request Exemption Step 1 in Arabic for the eligible user');
      await eligibleVatPage.openVatExemptionHub('ar');
      await eligibleVatPage.openExemptionCertificateSection('ar');
      await eligibleVatPage.openRequestExemptionForm('ar');

      await logStep('Step 02: Verify empty Email and Monthly Income fields accept manual data entry');
      await eligibleVatPage.expectManualEntryForEmptyEmailAndMonthlyIncome(updatedEmail, monthlyIncome);
    }
  );

  test(
    'SAK-TC-3405 Web-EN-Verify declaration content and submission using "Check Certificate Status"',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open Request Exemption Step 1 in English and proceed to Declaration');
      await vatPage.openVatExemptionHub('en');
      await vatPage.openExemptionCertificateSection('en');
      await vatPage.openRequestExemptionForm('en');
      await vatPage.proceedToDeclarationStep('en', monthlyIncome);

      await logStep('Step 02: Verify declaration text, accept declaration, submit, and verify persisted status');
      await vatPage.expectDeclarationContentAndSubmit('en', sakaniUserId);
      await vatPage.openExemptionCertificateSection('en');
      await vatPage.expectCertificateStatusAndCheckedOnDisplayed('en');
    }
  );

  test(
    'SAK-TC-3406 Web-AR-Verify declaration content and submission using "Check Certificate Status"',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open Request Exemption Step 1 in Arabic and proceed to Declaration');
      await vatPage.openVatExemptionHub('ar');
      await vatPage.openExemptionCertificateSection('ar');
      await vatPage.openRequestExemptionForm('ar');
      await vatPage.proceedToDeclarationStep('ar', monthlyIncome);

      await logStep('Step 02: Verify declaration text, accept declaration, submit, and verify persisted status');
      await vatPage.expectDeclarationContentAndSubmit('ar', sakaniUserId);
      await vatPage.openExemptionCertificateSection('ar');
      await vatPage.expectCertificateStatusAndCheckedOnDisplayed('ar');
    }
  );

  test(
    'SAK-TC-3407 Web-EN-Verify that user can find VAT Exemption result notification in the Notification Center',
    testAnnotation,
    async () => {
      test.skip(
        true,
        'Out of Scope: Unreachable UI feature and push notification dependency — Government Sakani portal does not expose a Notification Center and push notifications cannot be verified on Chromium.'
      );
    }
  );

  test(
    'SAK-TC-3408 Web-AR-Verify that user can find VAT Exemption result notification in the Notification Center',
    testAnnotation,
    async () => {
      test.skip(
        true,
        'Out of Scope: Unreachable UI feature and push notification dependency — Government Sakani portal does not expose a Notification Center and push notifications cannot be verified on Chromium.'
      );
    }
  );

  test(
    'SAK-TC-3409 Web-EN-Verify that if user already has VAT Exemption result, they are directed to the result page without resubmitting',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open the VAT Exemption service page in English');
      await vatPage.openVatExemptionHub('en');

      await logStep('Step 02: Start Exemption Certificate and verify direct display of the existing result without resubmitting');
      await vatPage.openExemptionCertificateSection('en');
      await vatPage.expectExistingResultRedirectWithoutResubmitForm('en');
    }
  );

  test(
    'SAK-TC-3410 Web-AR-Verify that if user already has VAT Exemption result, they are directed to the result page without resubmitting',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open the VAT Exemption service page in Arabic');
      await vatPage.openVatExemptionHub('ar');

      await logStep('Step 02: Start Exemption Certificate and verify direct display of the existing result without resubmitting');
      await vatPage.openExemptionCertificateSection('ar');
      await vatPage.expectExistingResultRedirectWithoutResubmitForm('ar');
    }
  );

  test(
    'SAK-TC-3411 Web-EN-Verify that user can view VAT Exemption certificate in full screen or download it to device',
    testAnnotation,
    async () => {
      test.skip(
        true,
        'Out of Scope: Missing test data — requires a verified test account with an issued VAT Exemption certificate to access full-screen viewer and PDF download actions.'
      );
    }
  );

  test(
    'SAK-TC-3412 Web-AR-Verify that user can view VAT Exemption certificate in full screen or download it to device',
    testAnnotation,
    async () => {
      test.skip(
        true,
        'Out of Scope: Missing test data — requires a verified test account with an issued VAT Exemption certificate to access full-screen viewer and PDF download actions.'
      );
    }
  );

  test(
    'SAK-TC-3413 Web-EN-Verify that user can input NIN and Certificate Number to retrieve certificate status from API',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open Certificate Inquiry in English and verify inquiry form');
      await vatPage.openVatExemptionHub('en');
      await vatPage.openCertificateInquirySection('en');
      await vatPage.expectInquiryFormDisplayed('en');

      await logStep('Step 02: Submit National ID and Certificate Number and verify available certificate details');
      await vatPage.submitCertificateInquiry(sakaniUserId, certificateNumber);
      await vatPage.expectInquiryAvailableCertificateDetails('en', sakaniUserId, certificateNumber);
    }
  );

  test(
    'SAK-TC-3414 Web-AR-Verify that user can input NIN and Certificate Number to retrieve certificate status from API',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open Certificate Inquiry in Arabic and verify inquiry form');
      await vatPage.openVatExemptionHub('ar');
      await vatPage.openCertificateInquirySection('ar');
      await vatPage.expectInquiryFormDisplayed('ar');

      await logStep('Step 02: Submit National ID and Certificate Number and verify available certificate details');
      await vatPage.submitCertificateInquiry(sakaniUserId, certificateNumber);
      await vatPage.expectInquiryAvailableCertificateDetails('ar', sakaniUserId, certificateNumber);
    }
  );

  test(
    'SAK-TC-3415 Web-EN-Verify that Non-Saudi users are restricted from submitting First Home VAT Exemption requests',
    testAnnotation,
    async () => {
      test.skip(
        true,
        'Out of Scope: Missing test data — requires a verified Non-Saudi (Iqama) test account to verify nationality restriction.'
      );
    }
  );

  test(
    'SAK-TC-3416 Web-AR-Verify that Non-Saudi users are restricted from submitting First Home VAT Exemption requests',
    testAnnotation,
    async () => {
      test.skip(
        true,
        'Out of Scope: Missing test data — requires a verified Non-Saudi (Iqama) test account to verify nationality restriction.'
      );
    }
  );

  test(
    'SAK-TC-3417 Web-EN-Verify that the First Home VAT Exemption service is not available for non-eligible users',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const nonEligibleVatPage = await openNonEligibleVatPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Services Catalog in English as a non-eligible user');
      await nonEligibleVatPage.openServicesCatalog('en');
      await nonEligibleVatPage.expectVatServiceNotListedInCatalog();

      await logStep('Step 02: Attempt direct URL access and verify service restriction message in English');
      await nonEligibleVatPage.expectVatServiceBlockedOnDirectUrl('en');
    }
  );

  test(
    'SAK-TC-3418 Web-AR-Verify that the First Home VAT Exemption service is not available for non-eligible users',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const nonEligibleVatPage = await openNonEligibleVatPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open the Services Catalog in Arabic as a non-eligible user');
      await nonEligibleVatPage.openServicesCatalog('ar');
      await nonEligibleVatPage.expectVatServiceNotListedInCatalog();

      await logStep('Step 02: Attempt direct URL access and verify service restriction message in Arabic');
      await nonEligibleVatPage.expectVatServiceBlockedOnDirectUrl('ar');
    }
  );

  test(
    'SAK-TC-3419 Web-EN-Verify system behavior when user inputs NIN and Certificate Number but no certificate exists',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open Certificate Inquiry in English and verify form inputs');
      await vatPage.openVatExemptionHub('en');
      await vatPage.openCertificateInquirySection('en');
      await vatPage.expectInquiryFormDisplayed('en');

      await logStep('Step 02: Submit National ID with a non-existent Certificate Number and verify the mismatch message');
      await vatPage.submitCertificateInquiry(sakaniUserId, nonExistentCertificateNumber);
      await vatPage.expectInquiryCertificateNotFound('en');
    }
  );

  test(
    'SAK-TC-3420 Web-AR-Verify system behavior when user inputs NIN and Certificate Number but no certificate exists',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const vatPage = await openPrimaryVatPage(browser, contextOptions, context, page);
      await logStep('Step 01: Open Certificate Inquiry in Arabic and verify form inputs');
      await vatPage.openVatExemptionHub('ar');
      await vatPage.openCertificateInquirySection('ar');
      await vatPage.expectInquiryFormDisplayed('ar');

      await logStep('Step 02: Submit National ID with a non-existent Certificate Number and verify the mismatch message');
      await vatPage.submitCertificateInquiry(sakaniUserId, nonExistentCertificateNumber);
      await vatPage.expectInquiryCertificateNotFound('ar');
    }
  );

  test(
    'SAK-TC-3421 Web-EN-Verify that the Real Estate VAT Exemption page displays the issued certificate details and active status when the user already has an available certificate',
    testAnnotation,
    async () => {
      test.skip(
        true,
        'Out of Scope: Missing test data — requires a verified test account with an active/issued Real Estate VAT Exemption certificate on the Exemption Certificate screen.'
      );
    }
  );

  test(
    'SAK-TC-3422 Web-AR-Verify that the Real Estate VAT Exemption page displays the issued certificate details and active status when the user already has an available certificate',
    testAnnotation,
    async () => {
      test.skip(
        true,
        'Out of Scope: Missing test data — requires a verified test account with an active/issued Real Estate VAT Exemption certificate on the Exemption Certificate screen.'
      );
    }
  );

  test(
    'SAK-TC-3423 Web-EN-Verify that the Real Estate VAT Exemption page displays the "Under Process" status message and request details when a certificate request is pending',
    testAnnotation,
    async () => {
      test.skip(
        true,
        'Out of Scope: Missing test data — requires a verified test account with a pending Under Process VAT Exemption request.'
      );
    }
  );

  test(
    'SAK-TC-3424 Web-AR-Verify that the Real Estate VAT Exemption page displays the "Under Process" status message and request details when a certificate request is pending',
    testAnnotation,
    async () => {
      test.skip(
        true,
        'Out of Scope: Missing test data — requires a verified test account with a pending Under Process VAT Exemption request.'
      );
    }
  );

  test(
    'SAK-TC-3425 Web-EN-Verify that an eligible first-time homebuyer with no issued certificate can view the application form and submit a new Real Estate VAT Exemption request',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const eligibleVatPage = await openEligibleVatPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open Real Estate Tax Exemption and review pre-filled personal details in English');
      await eligibleVatPage.openVatExemptionHub('en');
      await eligibleVatPage.openExemptionCertificateSection('en');
      await eligibleVatPage.openRequestExemptionForm('en');
      await eligibleVatPage.expectAutoFetchedNonEditableUserDetails('en', eligibleUserId);
      await eligibleVatPage.proceedToDeclarationStep('en', monthlyIncome);

      await logStep('Step 02: Accept declaration terms, submit the request, and verify updated certificate status');
      await eligibleVatPage.expectDeclarationContentAndSubmit('en', eligibleUserId);
      await eligibleVatPage.openExemptionCertificateSection('en');
      await eligibleVatPage.expectCertificateStatusAndCheckedOnDisplayed('en');
    }
  );

  test(
    'SAK-TC-3426 Web-AR-Verify that an eligible first-time homebuyer with no issued certificate can view the application form and submit a new Real Estate VAT Exemption request',
    testAnnotation,
    async ({ browser, contextOptions, context, page }) => {
      const eligibleVatPage = await openEligibleVatPage(browser, contextOptions, context, page);

      await logStep('Step 01: Open Real Estate Tax Exemption and review pre-filled personal details in Arabic');
      await eligibleVatPage.openVatExemptionHub('ar');
      await eligibleVatPage.openExemptionCertificateSection('ar');
      await eligibleVatPage.openRequestExemptionForm('ar');
      await eligibleVatPage.expectAutoFetchedNonEditableUserDetails('ar', eligibleUserId);
      await eligibleVatPage.proceedToDeclarationStep('ar', monthlyIncome);

      await logStep('Step 02: Accept declaration terms, submit the request, and verify updated certificate status');
      await eligibleVatPage.expectDeclarationContentAndSubmit('ar', eligibleUserId);
      await eligibleVatPage.openExemptionCertificateSection('ar');
      await eligibleVatPage.expectCertificateStatusAndCheckedOnDisplayed('ar');
    }
  );
});
