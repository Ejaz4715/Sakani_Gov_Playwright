import { test } from '@playwright/test';
import { Products, WebApp } from '@base-class/web-app';
import { logStep } from '@helpers/LogSteps';
import { DataHelper } from '@helpers/DataHelper';

const SERVICE = 'registration';
const readServiceData = () => DataHelper.readData().services[SERVICE];
const readEnvironments = () => DataHelper.readData().environments;

test.describe('Check user eligibility', () => {
  test('TC-01 Registered user checks the housing support eligibility', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ page }) => {
    await logStep('Step 00: Read data from json relative to the service');
    const environment = readEnvironments();
    const data = readServiceData();
    const app = new WebApp(page);
    const userPortalUrl = environment.userPortalUrl;
    const newUserId = data.newUserId;

    await logStep('Step 01: Open the user portal and login');
    await app.loginPage.gotoHomePage(userPortalUrl);
    await app.loginPage.openLogin();
    await app.loginPage.loginWithNafath(newUserId);
    await app.loginPage.waitForNafathPromptToDisappear();

    await logStep('Step 02: Navigate to user profile > Click on check eligibility');
    await app.marketplaceLandingPage.clickServicesMenu();
    await app.marketplaceLandingPage.selectServiceCatalogue();
    await app.eligibilityCheckPage.openEligibilityAndSubmitTerms();
    await app.registrationPage.checkAdditionalEligibilityCheckboxes();
    await app.registrationPage.clickNextButton();

    await logStep('Step 03: Select current region and city> Select preferred region, city and district');
    const registrationObjects = app.registrationPage.objects;
    await app.registrationPage.selectDropdownOption(registrationObjects.currentRegion, registrationObjects.riyadhOption);
    await page.waitForTimeout(2000);
    await app.registrationPage.selectDropdownOption(registrationObjects.currentCity, registrationObjects.shaqraOption);
    await page.waitForTimeout(2000);
    await app.registrationPage.selectDropdownOption(registrationObjects.preferredRegion, registrationObjects.makkahOption);
    await page.waitForTimeout(2000);
    await app.registrationPage.selectDropdownOption(registrationObjects.preferredCity, registrationObjects.jeddahOption);
    await page.waitForTimeout(2000);
    await app.registrationPage.selectDropdownOption(registrationObjects.preferredDistrict, registrationObjects.districtOption);

    await logStep('Step 04: Select current living status - rent');
    await page.waitForTimeout(2000);
    await app.registrationPage.selectDropdownOption(registrationObjects.currentLivingStatus, registrationObjects.rentalHouseOption);
    await app.registrationPage.clickConfirmButton();

    await logStep('Step 05: Validate the eligibility status is displayed');
    await app.registrationPage.validateEligibilityResult("eligible");
  });
});
