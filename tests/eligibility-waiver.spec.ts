import { test } from '@playwright/test';
import { Products, WebApp } from '@base-class/web-app';
import { DataHelper } from '@helpers/DataHelper';
import { logStep } from '@helpers/LogSteps';

const SERVICE = 'eligibility-waiver';
const readServiceData = () => DataHelper.readData().services[SERVICE];
const readEnvironments = () => DataHelper.readData().environments;

test.describe('Eligibility Waiver', () => {
  test('TC-01 User submit eligibility waiver request', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ page }) => {
    const data = readServiceData();
    const environments = readEnvironments();
    const app = new WebApp(page);
    const sakaniUserId = data.sakaniUserId;
    const userPortalUrl = environments.userPortalUrl;

    await logStep('Step 01: Navigate to government portal > Login');
    await app.loginPage.gotoHomePage(userPortalUrl);
    await app.loginPage.openLogin();
    await app.loginPage.loginWithNafath(sakaniUserId);
    await app.loginPage.waitForNafathPromptToDisappear();

    await logStep('Step 02: Navigate to service catalogue and start eligibility service');
    await app.marketplaceLandingPage.clickServicesMenu();
    await app.marketplaceLandingPage.selectServiceCatalogue();
    await app.eligibilityCheckPage.clickStartEligibilityService();

    await logStep('Step 03: Click on eligibility waiver card > Click on next button');
    await app.eligibilityWaiverPage.clickStartWaiverService();
    await app.eligibilityWaiverPage.clickOnNextButton();

    await logStep('Step 04: Select waiver assignee > Click on next button');
    await app.eligibilityWaiverPage.clickOnWaiverAssigneeRadioButton();
    await app.eligibilityWaiverPage.selectDobHijri(1390, 10, 10);
    await app.eligibilityWaiverPage.clickOnSubmitButton();

    await logStep('Step 05: Check on agree terms and conditions > Click on submit button');
    await app.eligibilityWaiverPage.checkOnAgreeTermsAndConditions();
    await app.eligibilityWaiverPage.clickOnSubmitButton();

    await logStep('Step 06: Enter otp code > Click on verify button');
    await app.eligibilityWaiverPage.enterOtp();
    await app.eligibilityWaiverPage.clickOnVerifyButton();

    await logStep('Step 07: Verify the request is submitted');
    await app.eligibilityWaiverPage.verifyTheWaiverRequestIsSubmitted();
  });

  test('TC-02 User undo eligibility waiver request', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ page }) => {
    const data = readServiceData();
    const environments = readEnvironments();
    const app = new WebApp(page);
    const sakaniUserId = data.sakaniUserId;
    const userPortalUrl = environments.userPortalUrl;

    await logStep('Step 01: Navigate to government portal > Login');
    await app.loginPage.gotoHomePage(userPortalUrl);
    await app.loginPage.openLogin();
    await app.loginPage.loginWithNafath(sakaniUserId);
    await app.loginPage.waitForNafathPromptToDisappear();

    await logStep('Step 02: Navigate to service catalogue and start eligibility service');
    await app.marketplaceLandingPage.clickServicesMenu();
    await app.marketplaceLandingPage.selectServiceCatalogue();
    await app.eligibilityCheckPage.clickStartEligibilityService();

    await logStep('Step 03: Validate the user is not eligible');
    await app.registrationPage.validateEligibilityResult("not eligible");

    await logStep('Step 04: Click on undo eligibility waiver card > Click on next button');
    await app.eligibilityWaiverPage.clickStartUndoWaiverService();
    await app.eligibilityWaiverPage.clickOnNextButton();

    await logStep('Step 05: Select undo reason > Click on next button');
    await app.eligibilityWaiverPage.clickOnUndoReasonRadioButton();
    await app.eligibilityWaiverPage.clickOnNextButton();

    await logStep('Step 06: Check on undo waived agreement > Click on submit button');
    await app.eligibilityWaiverPage.checkOnUndoWaivedAgreement();
    await app.eligibilityWaiverPage.clickConfirmButton();

    await logStep('Step 07: Enter otp code > Click on verify button');
    await app.eligibilityWaiverPage.enterOtp();
    await app.eligibilityWaiverPage.clickOnVerifyButton();

    await logStep('Step 08: Verify the undo request is submitted');
    await app.eligibilityWaiverPage.verifyTheUndoWaiverRequestIsSubmitted();

    await logStep('Step 09: Click done and validate the user is eligible');
    await app.eligibilityWaiverPage.clickDoneButton();
    await app.registrationPage.validateEligibilityResult("eligible");
  });
});
