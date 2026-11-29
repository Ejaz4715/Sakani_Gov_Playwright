import { Page, expect } from '@playwright/test';
import { DataHelper } from '@helpers/DataHelper';
import { LoginObjects } from '@objects/LoginObjects';
import { RegistrationObjects } from '@objects/RegistrationObjects';
import { Locator } from '@playwright/test';
type EligibilityStatus = 'eligible' | 'not eligible';
export class RegistrationPage {
  page: Page;
  readonly objects: RegistrationObjects;
  readonly loginObjects: LoginObjects;

  constructor(page: Page) {
    this.page = page;
    this.objects = new RegistrationObjects(page);
    this.loginObjects = new LoginObjects(page);
  }

  async incrementNewUserId() {
    const registrationData = DataHelper.readData().services?.registration;
    const currentUserId: string = registrationData?.newUserId ?? '';
    const userIdPrefix = '1110004';
    const initialUserId = `${userIdPrefix}000`;

    if (currentUserId && !new RegExp(`^${userIdPrefix}\\d{3}$`).test(currentUserId)) {
      throw new Error(`Invalid registration newUserId: ${currentUserId}`);
    }

    const nextUserId = (BigInt(currentUserId || initialUserId) + 1n).toString();
    DataHelper.updateServiceData('registration', 'newUserId', nextUserId);

    const nationalIdInput = this.objects.nationalIdInputfield;
    await nationalIdInput.fill(nextUserId);
    return nextUserId;
  }

  async fillRandomMobilePhone() {
    const phoneNumber = `5${Math.floor(10_000_000 + Math.random() * 90_000_000)}`;
    const mobilePhoneInput = this.objects.mobilePhoneInputfield;
    await mobilePhoneInput.fill(phoneNumber);
    return phoneNumber;
  }

  async fillRandomEmail() {
    const randomText = Math.random().toString(36).slice(2, 7).padEnd(5, '0');
    const email = `${randomText}@a.com`;
    const emailInput = this.objects.emailInputfield;
    await emailInput.fill(email);
    return email;
  }

  async fillOtp(otp: string) {
    if (!/^\d{4}$/.test(otp)) {
      throw new Error('OTP must be exactly 4 digits');
    }

    const otpInput = this.objects.otpInput;
    await otpInput.fill(otp);
  }

  async clickVerifyOtpButton() {
    const button = this.objects.otpVerifyButton;
    await button.waitFor({ state: 'visible' });
    await button.click();
  }

  async clickNextButton() {
    const button = this.objects.continueButton;
    await button.waitFor({ state: 'visible' });
    await button.click();
  }

  async isNewUserContinueButtonVisible() {
    const button = this.loginObjects.newUserContinueButton;
    return button.isVisible();
  }

  async clickExplorePropertiesButton() {
    const button = this.objects.explorePropertiesButton;
    await button.waitFor({ state: 'visible' });
    await button.click();
  }

  async checkTermsAndConditions() {
    const checkbox = this.objects.termsAndConditionsCheckbox;
    await this.objects.termsAndConditionsCheckboxLabel.click();
    await expect(checkbox).toBeChecked();
  }

  async clickEligibilityCheckButton() {
    const button = this.objects.eligibilityCheckButton;
    await button.waitFor({ state: 'visible' });
    await button.click();
  }

  async checkEligibilityTerms() {
    const checkbox = this.objects.eligibilityTermsCheckbox;
    await checkbox.waitFor({ state: 'visible' });
    await checkbox.check();
  }

  async clickAcceptTermsButton() {
    const button = this.objects.acceptTermsButton;
    await button.waitFor({ state: 'visible' });
    await button.click();
  }

  async clickConfirmButton() {
    const button = this.objects.confirmButton;
    await button.waitFor({ state: 'visible' });
    await button.click();
  }

  async checkAdditionalEligibilityCheckboxes() {
    for (const checkbox of [this.objects.firstCheckbox, this.objects.secondCheckbox, this.objects.thirdCheckbox]) {
      await checkbox.waitFor({ state: 'visible' });
      await checkbox.check();
    }
  }

  async selectDropdownOption(dropdown: Locator, option: Locator) {
    await dropdown.waitFor({ state: 'visible' });
    await dropdown.click();

    await option.waitFor({ state: 'visible' });
    await option.click();
  }

  async fillAllMatchingFields(fields: Locator, value: string | readonly string[]) {
    const fieldCount = await fields.count();

    if (fieldCount === 0) {
      throw new Error('No matching fields found');
    }

    if (Array.isArray(value) && value.length !== fieldCount) {
      throw new Error(`Expected ${fieldCount} values for matching fields, received ${value.length}`);
    }

    for (let index = 0; index < fieldCount; index++) {
      const field = fields.nth(index);
      await field.waitFor({ state: 'visible' });
      await field.fill(Array.isArray(value) ? value[index] : value);
    }
    return fieldCount;
  }

  async fillInputField(field: Locator, value: string | number) {
    const fieldCount = await field.count();

    if (fieldCount !== 1) {
      throw new Error(`Expected one field, found ${fieldCount}`);
    }

    await field.waitFor({ state: 'visible' });
    await field.fill(String(value));
  }

  async validateEligibilityResult(status: EligibilityStatus) {
    const eligibleText = this.objects.eligibilitySuccessMessage.first();
    const nonEligibleText = this.objects.notEligibilitySuccessMessage.first();
    if (status === 'eligible'){
      await expect (eligibleText, "Eligibility message is not found").toBeVisible({timeout: 20_000});
    }
    else{
      await expect (nonEligibleText, "Eligibility message is not found").toBeVisible({timeout: 20_000});
      }
  }
}
