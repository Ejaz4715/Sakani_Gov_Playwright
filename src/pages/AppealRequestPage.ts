import { expect, Locator, Page } from '@playwright/test';
import { AppealRequestObjects } from '@objects/AppealRequestObjects';

export class AppealRequestPage {
  page: Page;
  readonly objects: AppealRequestObjects;

  constructor(page: Page) {
    this.page = page;
    this.objects = new AppealRequestObjects(page);
  }

  async clickOnAppealRequestCard() {
    await this.clickLocator(this.objects.appealRequestCard);
  }

  // It will select reason whatever if duplicated
  async selectReason() {
    const dropdowns = this.objects.reasonDropdownList.filter({ visible: true });
    await expect(dropdowns.first(), 'Expected at least one visible dropdown').toBeVisible();
    const dropdownCount = await dropdowns.count();

    for (let index = 0; index < dropdownCount; index++) {
      await dropdowns.nth(index).click();
      const option = this.objects.reasonOption.filter({ visible: true }).first();
      await expect(option, 'Expected a visible dropdown option').toBeVisible();
      await option.click();
    }
  }
  // It will enter comments whatever if duplicated
  async enterComments(comment: string) {
    const fields = this.objects.commentsTextarea;
    const fieldCount = await fields.count();
    if (fieldCount === 0) {
      throw new Error('No comments fields found');
    }

    for (let index = 0; index < fieldCount; index++) {
      await fields.nth(index).fill(comment);
    }
  }
  async clickOnNextButton() {
    await this.clickLocator(this.objects.nextButton);
  }
  async uploadACopyOfNationalId(upload: string) {
    await this.objects.uploadNationalId.setInputFiles(upload);
    await this.page.waitForTimeout(5000);
  }
  async uploadACopyOfFamilyCard(upload: string) {
    await this.objects.uploadImageFromFamilyCard.setInputFiles(upload);
    await this.page.waitForTimeout(5000);
  }
  async clickOnSendButton() {
    await this.clickLocator(this.objects.sendButton);
  }
  async verifyUserSubmitTheRequest() {
    await expect(this.objects.successfulMessage).toBeVisible();
  }
  async closePayment() {
    const closeButton = this.objects.closeButton;
    await closeButton.click();
  }
  //Admin
  async clickOnTheAppeals() {
    await this.objects.appealsLink.click();
  }
  async enterBeneficiaryId(id: string | number) {
    await this.objects.beneficiaryId.fill(String(id));
  }
  async clickOnSearchButton() {
    await this.clickLocator(this.objects.searchButton);
  }
  async selectTheSearchedResult() {
    await this.clickLocator(this.objects.searchResult);
  }
  async clickOnReassignButton() {
    await this.clickLocator(this.objects.reassignButton);
  }
  async selectTeam() {
    await this.selectDropdownOption(this.objects.teamDropdownList, this.objects.teamOption);
  }
  async selectUser() {
    await this.selectDropdownOption(this.objects.userDropdownList, this.objects.userOption);
  }
  async clickOnReassignButtonFromPopup() {
    await this.clickLocator(this.objects.reassignPopUpButton);
  }
  async clickOnConfirmButton() {
    await this.clickLocator(this.objects.confirmButton);
  }
  async clickOnCloseButtonFromPopup() {
    await this.clickLocator(this.objects.closePopUpButton);
  }
  async clickOnCloseButtonOfNotePopup() {
    await this.page.waitForTimeout(3000);
    await this.clickLocator(this.objects.closeButtonOfNote);
  }
  async clickOnApproveButton() {
    await this.clickLocator(this.objects.approveButton);
  }
  async verifyApprovalPopupMessageIsPresent() {
    await expect(this.objects.approvalPopupMessage).toBeVisible();
  }

  private async clickLocator(locator: Locator): Promise<void> {
    await locator.waitFor({ state: 'visible' });
    await locator.click();
  }

  private async selectDropdownOption(dropdown: Locator, option: Locator): Promise<void> {
    const dropdowns = dropdown.filter({ visible: true });
    await expect(dropdowns.first(), 'Expected at least one visible dropdown').toBeVisible();
    const dropdownCount = await dropdowns.count();

    for (let index = 0; index < dropdownCount; index++) {
      await dropdowns.nth(index).click();
      const visibleOption = option.filter({ visible: true }).first();
      await expect(visibleOption, 'Expected a visible dropdown option').toBeVisible();
      await visibleOption.click();
    }
  }
}
