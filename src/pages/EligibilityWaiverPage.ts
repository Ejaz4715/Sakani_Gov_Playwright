import { Locator, Page, expect } from '@playwright/test';
import { EligibilityWaiverObjects } from '@objects/EligibilityWaiverObjects';

export class EligibilityWaiverPage {
  page: Page;
   waiverObjects: EligibilityWaiverObjects;

  constructor(page: Page) {
    this.page = page;
    this.waiverObjects = new EligibilityWaiverObjects(page);
  }

  async clickStartWaiverService(): Promise<void> {
    const startButton = this.waiverObjects.startWaiverServiceButton;
    await startButton.waitFor({ state: 'visible' });
    await startButton.click();
  }

  private async clickLocator(locator: Locator): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await locator.click();
  }

  async clickOnNextButton() {
    await this.clickLocator(this.waiverObjects.nextButton);
  }

  async clickOnWaiverAssigneeRadioButton() {
    await this.clickLocator(this.waiverObjects.waiverAssigneeRadioButton);
  }

  async checkOnAgreeTermsAndConditions() {
    await this.clickLocator(this.waiverObjects.agreesTermsAndCOnditionCheckbox);
  }

  async clickOnSubmitButton() {
    await this.clickLocator(this.waiverObjects.submitButton);
  }

  async verifyTheWaiverRequestIsSubmitted() {
    await expect(this.waiverObjects.waivedSuccessfulMessage).toBeVisible();
  }

  async clickOnUndoReasonRadioButton() {
    await this.clickLocator(this.waiverObjects.undoReasonRadioButton);
  }

  async checkOnUndoWaivedAgreement() {
    await this.clickLocator(this.waiverObjects.undoWaiveAgreementCheckbox);
  }

  async verifyTheUndoWaiverRequestIsSubmitted() {
    await expect(this.waiverObjects.undoWaivedSuccessfulMessage).toBeVisible();
  }

  async clickDoneButton() {
    await expect(this.waiverObjects.doneButton).toBeVisible({ timeout: 90000 });
    await this.waiverObjects.doneButton.click();
  }

  async clickConfirmButton() {
    await expect(this.waiverObjects.confirmButton).toBeVisible({ timeout: 90000 });
    await this.waiverObjects.confirmButton.click();
  }

  async enterOtp(otp = '1234') {
    await expect(this.waiverObjects.otpCode).toBeVisible({ timeout: 30000 });
    await this.waiverObjects.otpCode.fill(otp);
  }

  async clickOnVerifyButton() {
    await expect(this.waiverObjects.verifyButton).toBeVisible({ timeout: 90000 });
    await this.waiverObjects.verifyButton.click();
  }

  async clickDobTextbox() {
    await this.waiverObjects.dobInput.waitFor({ state: 'visible', timeout: 20_000 });
    await this.waiverObjects.dobInput.click();
  }

/**
 * Selects the user date of birth in hijri calender
 * @param year - Hijri year 'example: 1328'
 * @param month - month in number 'example: 12'
 * @param day - day in number 'example: 30'
 */
  async selectDobHijri(year: number, month: number, day:  number){
    await this.clickDobTextbox();
    const yearDropdown = this.waiverObjects.yearDropdown;
    await yearDropdown.waitFor({state: 'visible', timeout: 20_000});
    await yearDropdown.click();
    
    const yearsList = this.waiverObjects.yearsListOptions(year);
    await yearsList.waitFor({state: 'visible', timeout: 20_000});
    await yearsList.scrollIntoViewIfNeeded();
    await yearsList.click();

    const monthsButton = this.waiverObjects.monthsButton;
    await monthsButton.waitFor({state: 'visible', timeout: 20_000});
    await monthsButton.click();

    const monthsTable = this.waiverObjects.monthsTable.nth(month);
    await monthsTable.waitFor({state: 'visible', timeout: 20_000});
    await monthsTable.click();
    
    const daysTable = this.waiverObjects.daysTable.nth(day);
    await daysTable.waitFor({state: 'visible', timeout: 20_000});
    await daysTable.click();
  }

  async clickStartUndoWaiverService(): Promise<void> {
    const startButton = this.waiverObjects.startUndoWaiverServiceButton;
    await startButton.waitFor({ state: 'visible' });
    await startButton.click();
  }
}
