import { test, expect } from '@fixtures/pages.fixture';
import { logStep } from '@helpers/LogSteps';
import { Products } from '@base-class/web-app';
import { UserProfilePage } from '@pages/UserProfilePage';
import { Header } from '@components/Header';
import { TEST_USER } from '@data/testData';

test.describe('Account - profile page', () => {
  test('TC-01 User information is displayed correctly', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page from the authenticated header menu');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();

    await logStep('Step 02: Verify the user information fields and account identifier');
    await profile.expectUserInformationDisplayed(TEST_USER.nationalId);
  });

  test('TC-02 User Information section is displayed under My Information', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page from the authenticated header menu');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();

    await logStep('Step 02: Select My Information and verify the User Information section');
    await profile.clickMyInformationTab();
    await profile.expectUserInformationDisplayed();
  });

  test('TC-03 Empty OTP cannot be submitted', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page and the contact update popup');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();
    await profile.openContactUpdateDialog();

    await logStep('Step 02: Attempt contact verification without entering an OTP');
    await profile.fillContactEmail('profile-otp-check@example.com');
    await profile.submitContactUpdate();
    await profile.submitEmptyOtp();
  });

  test('TC-04 Update Contact Information button is displayed in Contact Information', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page from the authenticated header menu');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();

    await logStep('Step 02: Verify the update button appears in Contact Information');
    await profile.expectUpdateContactButtonVisible();
  });

  test('TC-05 Invalid email format is rejected', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page and the contact update popup');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();
    await profile.openContactUpdateDialog();

    await logStep('Step 02: Enter an incorrectly formatted email address');
    await profile.fillContactEmail('invalid-email');
    await profile.expectContactUpdateInvalid();
  });

  test('TC-06 Invalid mobile is rejected when email is valid', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page and the contact update popup');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();
    await profile.openContactUpdateDialog();

    await logStep('Step 02: Enter a valid email address and invalid mobile number');
    await profile.fillContactEmail('profile-check@example.com');
    await profile.fillContactMobile('12345');
    await profile.expectContactUpdateInvalid();
  });

  test('TC-07 Mobile numbers exceeding the allowed length are rejected', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page and the contact update popup');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();
    await profile.openContactUpdateDialog();

    await logStep('Step 02: Enter a mobile number longer than the accepted length');
    await profile.fillContactMobile('5123456789012');
    await profile.expectContactMobileValue('512345678');
  });

  test('TC-08 Registered phone number and email are displayed correctly', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page from the authenticated header menu');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();

    await logStep('Step 02: Verify the registered contact values use expected formats');
    await profile.expectContactInformationDisplayed();
  });

  test('TC-09 My Information tab is displayed on the Profile page', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page from the authenticated header menu');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();

    await logStep('Step 02: Verify the My Information tab is available');
    await profile.expectMyInformationTabVisible();
  });

  test('TC-10 Mobile Number cannot be left empty', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page and the contact update popup');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();
    await profile.openContactUpdateDialog();

    await logStep('Step 02: Clear the mobile number and confirm the update is blocked');
    await profile.fillContactMobile('');
    await profile.expectContactUpdateInvalid();
  });

  test('TC-11 Unverified email displays an email verification notification', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page from the authenticated header menu');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();
    test.skip(!(await profile.isEmailVerificationAvailable()), 'The authenticated test account email is already verified.');

    await logStep('Step 02: Verify the notice shown for an unverified email');
    await profile.expectEmailVerificationNotice();
  });

  test('TC-12 Email cannot be left empty', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page and the contact update popup');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();
    await profile.openContactUpdateDialog();

    await logStep('Step 02: Clear the email address and confirm the update is blocked');
    await profile.fillContactEmail('');
    await profile.expectContactUpdateInvalid();
  });

  test('TC-13 Contact Information section is displayed under My Information', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page and select My Information');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();
    await profile.clickMyInformationTab();

    await logStep('Step 02: Verify the contact section and its registered values');
    await profile.expectContactInformationDisplayed();
  });

  test('TC-14 Back button returns to the previous page', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const previousUrl = authenticatedSessionPage.url();
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page from the authenticated header menu');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();

    await logStep('Step 02: Use Back and verify the previous URL is restored');
    await profile.goBackToPreviousPage();
    await expect(authenticatedSessionPage).toHaveURL(previousUrl);
  });

  test('TC-15 Verify option initiates email verification', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page from the authenticated header menu');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();
    test.skip(!(await profile.isEmailVerificationAvailable()), 'The authenticated test account email is already verified.');

    await logStep('Step 02: Start email verification and wait for its confirmation');
    await profile.requestEmailVerification();
  });

  test('TC-16 Update Contact Information opens the update popup', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page from the authenticated header menu');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();

    await logStep('Step 02: Open the contact update popup');
    await profile.openContactUpdateDialog();
  });

  test('TC-17 Clicking My Information displays personal and contact information', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page from the authenticated header menu');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();

    await logStep('Step 02: Open My Information and confirm both information sections');
    await profile.clickMyInformationTab();
    await profile.expectUserInformationDisplayed(TEST_USER.nationalId);
    await profile.expectContactInformationDisplayed();
  });

  test('TC-18 Cancel closes contact editing without saving changes', { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any }, async ({ authenticatedSessionPage }) => {
    const profile = new UserProfilePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Profile page and capture the saved contact information');
    await new Header(authenticatedSessionPage).openUserMenuItem(/ملفي الشخصي|My Profile|Profile|Personal information/i);
    await profile.expectProfilePageDisplayed();
    const originalDetails = await profile.displayedContactDetails();
    await profile.openContactUpdateDialog();

    await logStep('Step 02: Change contact values, cancel, and verify saved values are unchanged');
    await profile.fillContactMobile('512345678');
    await profile.fillContactEmail('unsaved-change@example.com');
    await profile.cancelContactUpdate();
    await profile.expectContactDetailsUnchanged(originalDetails);
  });
});
