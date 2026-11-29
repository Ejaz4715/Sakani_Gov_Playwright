import { test, expect } from '@fixtures/pages.fixture';
import { Products } from '@base-class/web-app';
import { logStep } from '@helpers/LogSteps';
import { DataHelper } from '@helpers/DataHelper';
import { RegistrationPage } from '@pages/RegistrationPage';
import { LoginObjects } from '@objects/LoginObjects';

const SERVICE = 'registration';
const readServiceData = () => DataHelper.readData().services[SERVICE];
const readEnvironments = () => DataHelper.readData().environments;

test.describe('User registration and check eligibility', () => {
  test('TC-01 New user registration completes after Nafath', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ loginPage, page }) => {

    await logStep('Step 01: Open the new platform login page');
    await loginPage.open();
    await loginPage.expectFormRendered();

    await logStep('Step 02: Submit a new 10-digit national identifier');
    const data = readServiceData();
    const currentId = data.newUserId;

    const nextId = (BigInt(currentId) + 1n).toString();
    DataHelper.updateServiceData('registration', 'newUserId', nextId);
    await loginPage.enterIdentifier(nextId);
    await loginPage.submitIdentifier();

    await logStep('Step 03: Wait for Nafath approval and confirm customer information');
    await expect(loginPage.nafathPushHeading.first()).toBeVisible();
    await expect(loginPage.nafathPushHeading.first()).toBeHidden();
    await expect(loginPage.customerInfoHeading).toBeVisible();

    const registrationPage = new RegistrationPage(page);
    await logStep('Step 04: Confirm the identity information');
    await registrationPage.clickConfirmButton();

    await logStep('Step 05: Enter contact details and accept the terms');
    await registrationPage.fillRandomMobilePhone();
    await registrationPage.fillRandomEmail();
    await registrationPage.checkTermsAndConditions();

    await logStep('Step 06: Confirm contact details and finish registration');
    await registrationPage.clickConfirmButton();

    await logStep('Step 07: Enter the registration OTP and verify it');
    await registrationPage.fillOtp('1234');
    await registrationPage.clickVerifyOtpButton();

    await logStep('Step 08: Verify registration reaches the signed-in profile');
    await expect(new LoginObjects(page).helloProfileText).toBeVisible();
  });
});
