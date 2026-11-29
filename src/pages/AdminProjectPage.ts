import { AdminProjectObjects } from '@objects/AdminProjectsObjects';
import { expect, Page } from '@playwright/test';
import fs from 'fs';
import path from 'node:path';

export class AdminProjectPage {
  page: Page;
  readonly adminProjectObjects: AdminProjectObjects;
  private authFile = path.join(process.cwd(), '.auth', 'admin-auth-session.json');

  constructor(page: Page) {
    this.page = page;
    this.adminProjectObjects = new AdminProjectObjects(page);
  }

  async loginOld(url: string, username: string, password: string, otp = '1234') {
    await this.page.goto(url);
    await this.adminProjectObjects.loginUsernameInput.fill(username);
    await this.adminProjectObjects.loginPasswordInput.fill(password);
    await this.adminProjectObjects.loginButton.click();
    const otpInput = this.adminProjectObjects.otpInput;
    await expect(otpInput).toBeVisible({ timeout: 30000 });
    await otpInput.fill(otp);
    await this.adminProjectObjects.otpConfirmButton.click();
  }

  async login(url: string, username: string, password: string, otp = '1234') {
    const adminMenuLink = this.adminProjectObjects.internalInventoryLink;

    const authDirectory = path.dirname(this.authFile);
    if (!fs.existsSync(authDirectory)) {
      fs.mkdirSync(authDirectory, { recursive: true });
    }

    let restoredSession = false;
    if (fs.existsSync(this.authFile)) {
      try {
        const storageState = JSON.parse(fs.readFileSync(this.authFile, 'utf-8'));
        await this.page.context().setStorageState(storageState);
        restoredSession = true;
      } catch (error) {
        console.warn('Could not restore the cached admin session; logging in with credentials.', error);
      }
    }

    if (restoredSession) {
      const projectsResponseCheck = this.page
        .waitForResponse((response) => new URL(response.url()).pathname === '/mainIntermediaryApi/v4/admin/projects', { timeout: 30000 })
        .then(
          (response) => ({ response }),
          (error: unknown) => ({ error })
        );
      await this.page.goto(url, { waitUntil: 'domcontentloaded' });
      try {
        await adminMenuLink.waitFor({ state: 'visible', timeout: 15000 });
        await adminMenuLink.click({ timeout: 15000 });
        await this.adminProjectObjects.projectsLink.click({ timeout: 15000 });
      } catch (error) {
        if (!(error instanceof Error && error.name === 'TimeoutError')) {
          throw error;
        }
      }

      const result = await projectsResponseCheck;
      if ('response' in result && result.response.ok()) {
        await this.page.goto(url, { waitUntil: 'domcontentloaded' });
        return;
      }
      if ('error' in result && !(result.error instanceof Error && result.error.name === 'TimeoutError')) {
        throw result.error;
      }

      console.info('Cached admin session is expired or invalid; logging in with credentials.');
      fs.unlinkSync(this.authFile);
      await this.page.context().clearCookies();
      await this.page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
      await this.page.reload({ waitUntil: 'domcontentloaded' });
    } else {
      await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    }

    const usernameInput = this.adminProjectObjects.loginUsernameInput;
    await expect(usernameInput, 'Admin login username field should be visible').toBeVisible({
      timeout: 30000,
    });
    await usernameInput.fill(username);
    await this.adminProjectObjects.loginPasswordInput.fill(password);
    await this.adminProjectObjects.loginButton.click();

    // 4. Handle the OTP verification step
    const otpInput = this.adminProjectObjects.otpInput;
    await expect(otpInput).toBeVisible({ timeout: 30000 });
    await otpInput.fill(otp);
    await this.adminProjectObjects.otpConfirmButton.click();

    // 5. Verify successful login completion and dashboard arrival
    await expect(otpInput, 'OTP step should close after successful confirmation').toBeHidden({
      timeout: 40000,
    });
    await expect(adminMenuLink, 'Admin navigation should appear after login').toBeVisible({
      timeout: 40000,
    });

    await this.page.context().storageState({ path: this.authFile });
  }

  async openProjectCreation() {
    await this.clickInternalInventory();
    await this.clickProjectsLink();
    await this.clickAddNewProjectButton();
  }

  async clickProjectsLink() {
    await this.adminProjectObjects.projectsLink.click();
  }

  async clickAddNewProjectButton() {
    await this.adminProjectObjects.addNewProjectButton.click();
  }

  async fillProjectName(projectName: string) {
    await this.adminProjectObjects.projectNameField.fill(projectName);
  }

  async selectProjectType(projectType: string) {
    const projectTypeDropdown = this.adminProjectObjects.projectTypeDropdown;
    const projectTypeOption = this.adminProjectObjects.projectTypeOption(projectType);
    for (let attempt = 0; attempt < 5; attempt++) {
      await projectTypeDropdown.click();
      if (await projectTypeOption.isVisible().catch(() => false)) {
        break;
      }
      await this.page.waitForTimeout(2000);
    }
    await expect(projectTypeOption).toBeVisible({ timeout: 30000 });
    await projectTypeOption.click();
  }

  async selectRegion(region: string) {
    await this.adminProjectObjects.regionDropdown.click();
    const regionOption = this.adminProjectObjects.regionOption(region);
    await this.page.waitForTimeout(2000);
    await regionOption.click();
  }

  async selectCity(city: string) {
    await this.adminProjectObjects.cityDropdown.click();
    const cityOption = this.adminProjectObjects.cityOption(city);
    await cityOption.click();
  }

  async selectDeveloperName(developerName: string) {
    await this.adminProjectObjects.developerInput.fill(developerName);
    const developerOption = this.adminProjectObjects.developerOption(developerName);
    await developerOption.click();
  }

  async toggleBookableOn() {
    await this.adminProjectObjects.bookableSwitch.click();
  }

  async selectProjectStatus(status: string) {
    await this.adminProjectObjects.statusDropdown.click();
    const projectStatusOption = this.adminProjectObjects.projectStatusOption(status);
    await projectStatusOption.click();
  }

  async fillWafiLicenseExpiryDate(date: string) {
    await this.adminProjectObjects.wafiExpiryDate.fill(date);
  }

  async selectSubsidyType(option: string) {
    await this.adminProjectObjects.subsidyTypeDropdown.click();
    const subsidyTypeOption = this.adminProjectObjects.subsidyTypeOption(option);
    await subsidyTypeOption.click();
  }

  async fillMaxSubsidyAmount(amount: string) {
    await this.adminProjectObjects.maxSubsidyAmountField.fill(amount);
  }

  async clickDeveloperPartnerShipDropdown() {
    const dropdown = this.adminProjectObjects.developerPartnerShipTypeDropdown;
    await dropdown.waitFor({ state: 'visible', timeout: 20000 });
    await dropdown.click();
  }

  async validateThePresenceOfPartnershipOption(option: string) {
    const listOption = this.adminProjectObjects.developerPartnerShipTypeListOptions(option);
    await expect(listOption, 'Partnership option is not present (' + option + ')').toBeVisible({ timeout: 20000 });
  }

  async selectPartnershipOption(option: string) {
    const listOption = this.adminProjectObjects.developerPartnerShipTypeListOptions(option);
    await listOption.waitFor({ state: 'visible', timeout: 20000 });
    await listOption.click();
  }

  async fillProjectAgreementDate(date: string) {
    const signDate = this.adminProjectObjects.projectAgreementDate;
    await signDate.clear();
    await signDate.fill(date);
  }

  async fillProjectAgreementEndDate(date: string) {
    const endDate = this.adminProjectObjects.agreementEndDate;
    await endDate.clear();
    await endDate.fill(date);
  }

  async validatePresenceOfAgreementDateRequiredText() {
    const errorMessage = this.adminProjectObjects.projectAgreementDateRequiredMessage;
    await expect(errorMessage, 'Error message is not present').toBeVisible({ timeout: 20000 });
  }

  async enterAgreementAmount(amount: string) {
    const textbox = this.adminProjectObjects.agreementAmount;
    await textbox.waitFor({ state: 'visible', timeout: 20000 });
    await textbox.clear();
    await textbox.fill(amount);
  }

  async fillProjectLicenseNumber(licenseNumber: string) {
    await this.adminProjectObjects.projectLicenseNumber.fill(licenseNumber);
  }

  async fillProjectLicenseDate(date: string) {
    await this.adminProjectObjects.projectLicenseDate.fill(date);
  }

  async fillEscrowAccountName(accountName: string) {
    await this.adminProjectObjects.escrowAccountName.fill(accountName);
  }

  async fillEscrowAccountNumber(accountNumber: string) {
    await this.adminProjectObjects.escrowAccountNumber.fill(accountNumber);
  }

  async selectBank(bankName: string) {
    await this.adminProjectObjects.bankDropdown.first().click();
    const bankOption = this.adminProjectObjects.bankOption(bankName);
    await bankOption.click();
  }

  async fillDeductionPercentage(percentage: string) {
    await this.adminProjectObjects.deductionPercentageField.fill(percentage);
  }

  async fillDeedIssueCityArabic(city: string) {
    await this.adminProjectObjects.deedIssueCityArabic.fill(city);
  }

  async fillDeedIssueCityEnglish(city: string) {
    await this.adminProjectObjects.deedIssueCityEnglish.fill(city);
  }

  async fillDeedDate(date: string) {
    await this.adminProjectObjects.deedDate.fill(date);
  }

  async clickSaveButton() {
    await this.adminProjectObjects.saveButton.click();
  }

  async validateProjectSavedToastMessage() {
    await expect(this.adminProjectObjects.saveSuccessMessage, 'Project saved message is not displayed').toBeVisible({ timeout: 120000 });
  }

  async linkProjectToAzm() {
    await this.page.waitForTimeout(3000);
    const azmToggle = this.adminProjectObjects.azmToggle;
    if ((await azmToggle.getAttribute('aria-checked')) === 'false') {
      await azmToggle.click();
      await this.page.waitForTimeout(5000);
    }
    await expect(azmToggle).toHaveAttribute('aria-checked', 'true');
  }

  async expectFinancingEntitiesVisible() {
    await expect(this.adminProjectObjects.financingEntitiesHeading).toBeVisible({ timeout: 30000 });
  }

  async clickFinancingEntities() {
    await this.adminProjectObjects.financingEntitiesHeading.click();
  }

  async expectBankNameVisibility(targetName: string) {
    const targetCell = this.adminProjectObjects.financialEntitiesBankNameCell(targetName);
    await expect(targetCell, 'The updated bank name is not present').toBeVisible({ timeout: 30000 });
  }

  async expectSelectAllRowsVisible() {
    await expect(this.adminProjectObjects.selectAllRowsCheckbox).toBeVisible({ timeout: 30000 });
  }

  async clickSelectAllRows() {
    await this.adminProjectObjects.selectAllRowsCheckbox.click();
  }

  async clickUnitsTab() {
    await this.adminProjectObjects.unitsTab.click();
  }

  async expectImportNewUnitButtonVisible() {
    await expect(this.adminProjectObjects.importNewUnitButton).toBeVisible({ timeout: 30000 });
  }

  async clickImportNewUnitButton() {
    await this.adminProjectObjects.importNewUnitButton.click();
  }

  async expectResidentialUnitTypeVisible() {
    this.page.waitForTimeout(3000);
    await expect(this.adminProjectObjects.residentialUnitType).toBeVisible({ timeout: 30000 });
  }

  async openResidentialUnitTypeDropdown() {
    this.page.waitForTimeout(7000);
    await this.adminProjectObjects.residentialUnitType.click();
  }

  async selectApartmentUnitType() {
    this.page.waitForTimeout(1000);
    await this.adminProjectObjects.apartmentOption.click();
  }

  async uploadUnitsFile(filePath: string) {
    const fileInput = this.adminProjectObjects.unitsFileInput;
    await fileInput.setInputFiles(filePath);
  }

  async clickImportSaveButton() {
    await this.adminProjectObjects.importSaveButton.click();
  }

  async waitForUnitImportCompletion() {
    await this.page.waitForTimeout(12000);
    let completed = false;
    while (!completed) {
      await this.page.reload();
      await this.page.waitForTimeout(3000);
      completed = await this.adminProjectObjects.importCompleteMessage
        .isVisible()
        .catch(() => false);
      if (!completed) {
        await this.page.waitForTimeout(3000);
      }
    }
  }

  async clickApproveButton() {
    await this.adminProjectObjects.approveButton.click();
  }

  async clickConfirmButton() {
    await this.adminProjectObjects.confirmButton.click();
  }

  async waitForImportConfirmation() {
    await this.page.waitForTimeout(3000);
  }

  async clickBackButton() {
    await this.adminProjectObjects.backButton.click();
  }

  async clickProjectMediaTab() {
    await this.adminProjectObjects.visualContentTab.first().click();
  }

  async uploadBannerImage(filePath: string) {
    const bannerImageInput = this.adminProjectObjects.bannerImageInput;
    await bannerImageInput.setInputFiles(filePath);
  }

  async uploadMasterPlanImage(filePath: string) {
    const masterPlanImageInput = this.adminProjectObjects.masterPlanImageInput;
    await masterPlanImageInput.setInputFiles(filePath);
  }

  async uploadAerialImage(filePath: string) {
    const aerialImageInput = this.adminProjectObjects.aerialImageInput;
    await aerialImageInput.setInputFiles(filePath);
  }

  async clickUploadButton() {
    await this.adminProjectObjects.uploadButton.click();
    await this.page.waitForTimeout(2000);
  }

  async selectDisplayMethod(option: string) {
    await this.adminProjectObjects.displayMethodDropdown.first().click();
    const displayMethodOption = this.adminProjectObjects.displayMethodOption(option);
    await displayMethodOption.click();
  }

  async fillDetailsTitleArabic(value: string) {
    await this.adminProjectObjects.detailsTitleArabic.fill(value);
  }

  async fillDetailsTitleEnglish(value: string) {
    await this.adminProjectObjects.detailsTitleEnglish.fill(value);
  }

  async fillFirstUnitReadyDate(value: string) {
    await this.adminProjectObjects.firstUnitReadyDate.fill(value);
  }

  async fillNameArabic(value: string) {
    await this.adminProjectObjects.nameArabic.fill(value);
  }

  async fillNameEnglish(value: string) {
    await this.adminProjectObjects.nameEnglish.fill(value);
  }

  async fillSummaryArabic(value: string) {
    await this.adminProjectObjects.summaryArabic.fill(value);
  }

  async fillSummaryEnglish(value: string) {
    await this.adminProjectObjects.summaryEnglish.fill(value);
  }

  async fillDescriptionArabic(value: string) {
    await this.adminProjectObjects.descriptionArabic.fill(value);
  }

  async fillDescriptionEnglish(value: string) {
    await this.adminProjectObjects.descriptionEnglish.fill(value);
  }

  async fillStartingPrice(value: string) {
    await this.adminProjectObjects.startingPrice.fill(value);
  }

  async fillLatitude(value: string) {
    await this.adminProjectObjects.latitude.fill(value);
  }

  async fillLongitude(value: string) {
    await this.adminProjectObjects.longitude.fill(value);
  }
  async expectMediaUploadComplete(index: number) {
    await expect(this.adminProjectObjects.uploadStatus.nth(index)).toBeVisible({
      timeout: 120000,
    });
    await this.page.waitForTimeout(1500);
  }

  async fillGuaranteeAfterServices(value: string) {
    await this.adminProjectObjects.guarenteeAfterServices.fill(value);
  }

  async clickMediaSaveButton() {
    await this.adminProjectObjects.mediaSaveButton.click();
    await this.page.waitForTimeout(3000);
  }

  async clickProjectDetailsTab() {
    await this.adminProjectObjects.projectDetailsTab.click();
  }

  async clickProjectDetailsText() {
    await this.adminProjectObjects.projectDetailsText.click();
  }

  async clickRequestMediaApprovalButton() {
    await this.adminProjectObjects.requestMediaApprovalButton.click();
  }

  async clickAcceptUploadedMediaButton() {
    await this.adminProjectObjects.acceptUploadedMediaButton.click();
  }

  async clickKeepProjectUnpublishedButton() {
    await this.adminProjectObjects.keepProjectUnpublishedButton.click();
  }

  async clickUnitModelsSection() {
    await this.adminProjectObjects.unitModelsSection.click();
  }

  async clickUnitModelCell() {
    await this.adminProjectObjects.unitModelCell.click();
  }

  async clickMediaDraftSection() {
    await this.adminProjectObjects.mediaDraftSection.click();
  }

  async clickPublishUnitButton() {
    this.checkMediaApproveButton();
    const publishButton = this.adminProjectObjects.publishUnitButton;
    await publishButton.click();
    while (true) {
      await this.page.waitForTimeout(3000);
      if (!(await publishButton.isVisible().catch(() => false))) break;
      await this.page.reload();
    }
  }

  async checkMediaApproveButton() {
    const approveMediaButton = this.adminProjectObjects.acceptUploadedMediaButton;
    while (true) {
      await this.page.waitForTimeout(3000);
      if (!(await approveMediaButton.isVisible().catch(() => false))) break;
      await approveMediaButton.click();
    }
  }

  async clickUnitModelLink() {
    const unitModelLink = this.adminProjectObjects.unitModelLink;
    await unitModelLink.waitFor({ state: 'visible' });
    await unitModelLink.click();
    await this.page.waitForTimeout(3000);
    const chevronElement = this.adminProjectObjects.rightTabArrow;
    if (await chevronElement.isVisible().catch(() => false)) await chevronElement.click();
  }

  async waitForMediaApproval() {
    const visualContentTab = this.adminProjectObjects.mediaApprovalText;
    while (!(await visualContentTab.isVisible().catch(() => false))) {
      await this.page.reload();
      await this.page.waitForTimeout(2000);
    }
    await expect(visualContentTab).toBeVisible();
  }

  async selectAvailableProjectStatus() {
    await this.adminProjectObjects.statusDropdown.click();
    await this.adminProjectObjects.projectStatusAvailableOption.click();
  }

  async enableAvailableForBookingToggle() {
    const bookingToggle = this.adminProjectObjects.bookingAvailableToggle;
    await expect(bookingToggle).toBeVisible({ timeout: 30000 });
    if ((await bookingToggle.getAttribute('aria-checked')) === 'false') {
      await bookingToggle.click();
    }
    await expect(bookingToggle).toHaveAttribute('aria-checked', 'true');
  }

  async publishProject() {
    await this.waitForMediaApproval();
    const publishedToggle = this.adminProjectObjects.projectPublishedToggle;
    await expect(publishedToggle).toBeVisible({ timeout: 30000 });
    if ((await publishedToggle.getAttribute('aria-checked')) === 'false') {
      await publishedToggle.click();
    }
    await expect(publishedToggle).toHaveAttribute('aria-checked', 'true');
  }

  async expandProjectSettings() {
    await this.adminProjectObjects.settingsSectionHeading.click();
  }

  async enableRefundToggle() {
    const RefundubleToggel = this.adminProjectObjects.refundToggle;
    await expect(RefundubleToggel).toBeVisible({ timeout: 30000 });
    const isRefundbleChecked = await RefundubleToggel.getAttribute('aria-checked');
    if (isRefundbleChecked === 'false') {
      await RefundubleToggel.click();
      await expect(RefundubleToggel).toHaveAttribute('aria-checked', 'true');
    } else {
      await expect(RefundubleToggel).toHaveAttribute('aria-checked', 'true');
    }
  }

  async openProjects() {
    await this.clickInternalInventory();
    await this.clickProjectsLink();
  }

  async openResaleRequests() {
    await this.clickInternalInventory();
    await this.adminProjectObjects.resaleRequestsLink.click();
  }

  async clickInternalInventory() {
    await this.adminProjectObjects.internalInventoryLink.click();
  }

  async openAuctionCreation() {
    await this.adminProjectObjects.auctionsLink.click();
    await this.adminProjectObjects.auctionProjectsLink.click();
    await this.adminProjectObjects.newAuctionProjectButton.click();
  }

  async clickPartner() {
    await this.clickPartnerLink();
  }

  async clickNeighbourGreeting() {
    await this.adminProjectObjects.neighbourGreetingLink.click();
  }

  async openVoucherManagement() {
    await this.adminProjectObjects.voucherManagementLink.click();
  }

  async openFinancialInstitutes() {
    await this.clickPartner();
    await this.adminProjectObjects.financialInstitutesLink.click();
  }

  async selectRegionAndCity(region = 'الرياض') {
    await this.adminProjectObjects.regionSelectCombobox.click();
    await this.adminProjectObjects.regionOptionByName(region).click();
    await this.adminProjectObjects.cityDropdown.click();
    await this.adminProjectObjects.genericOption
      .click();
  }

  async saveAndExpectSuccess() {
    await this.clickSaveButton();
    await expect(this.adminProjectObjects.saveSuccessMessage).toBeVisible({
      timeout: 120000,
    });
  }

  async clickCompletionPercentageSwitch(shouldBeChecked: boolean) {
    const completionPercentageSwitch = this.adminProjectObjects.completionPercentageSwitch;
    const completionPercentageValue = this.adminProjectObjects.completionPercentageValue;

    await expect(completionPercentageValue).toBeVisible();
    const isChecked = (await completionPercentageValue.getAttribute('aria-checked')) === 'true';
    if (isChecked !== shouldBeChecked) {
      await completionPercentageSwitch.click();
    }
    await expect(completionPercentageValue).toHaveAttribute('aria-checked', String(shouldBeChecked));
  }

  async clickSelectAllRowsForBankClassState(shouldNotContainActive: boolean) {
    const bankRows = this.adminProjectObjects.banksCheckboxesValue;
    await expect(bankRows.first()).toBeVisible({ timeout: 30000 });
    const rowCount = await bankRows.count();

    for (let index = 0; index < rowCount; index++) {
      const rowClass = await bankRows.nth(index).getAttribute('class');
      const isActive = rowClass?.split(/\s+/).includes('active') ?? false;

      if (shouldNotContainActive && !isActive) {
        await this.expectSelectAllRowsVisible();
        await this.clickSelectAllRows();
        return;
      }

      if (!shouldNotContainActive && isActive) {
        await this.expectSelectAllRowsVisible();
        await this.clickSelectAllRows();
        await this.clickSelectAllRows();
        return;
      }
    }
  }

  async clickPartnerLink() {
    await this.adminProjectObjects.partnerLink.click();
  }
  async fillDeveloperName(developerName: string) {
    const developerNameInputfield = this.adminProjectObjects.devloperNameInputField;
    await this.page.waitForTimeout(2000);
    await expect(developerNameInputfield).toBeVisible({ timeout: 90000 });
    await developerNameInputfield.fill(developerName);
    await this.page.waitForTimeout(2000);
    await developerNameInputfield.press('Enter');
  }

  async clickOnDeveloperNameResult(value: string | number) {
    const developerNameResult = this.adminProjectObjects.devloperNameResult.getByText(String(value), {
      exact: true,
    });
    await expect(developerNameResult).toBeVisible({ timeout: 90000 });
    await developerNameResult.click();
  }

  async verifyDeveloperInformationPageText(expectedText: string) {
    await expect(this.adminProjectObjects.developerInformationPage).toHaveText(expectedText);
  }
  async fillDeveloperPhoneNumber(developerPhoneNumber: string) {
    const developerPhoneNumberInputfiled = this.adminProjectObjects.developerPhoneNumberInputfiled;

    await expect(developerPhoneNumberInputfiled).toBeVisible({ timeout: 90000 });
    await developerPhoneNumberInputfiled.fill(developerPhoneNumber);
  }

  async clickDeveloperContactInfoSwitch(shouldBeChecked: boolean) {
    const developarContactInofSwitch = this.adminProjectObjects.developarContactInofSwitch;
    const developarContactInofValue = this.adminProjectObjects.developarContactInofValue;
    await expect(developarContactInofValue).toBeVisible();
    const isChecked = (await developarContactInofValue.getAttribute('aria-checked')) === 'true';
    if (isChecked !== shouldBeChecked) {
      await developarContactInofSwitch.click();
    }
    await expect(developarContactInofValue).toHaveAttribute('aria-checked', String(shouldBeChecked));
  }

  async searchFinancialInstitute(targetName: string) {
    while (true) {
      const targetCell = this.adminProjectObjects.financialInstituteNameCell(targetName);

      // 2. Check if the cell is visible on the current page
      const isPresent = await targetCell.isVisible({ timeout: 20000 });
      if (isPresent) {
        await targetCell.click();
        break;
      }

      // 3. Move to the next page using your exact Arabic locator
      const nextButton = this.adminProjectObjects.financialInstitutesNextPageButton;
      await nextButton.click();
      await this.page.waitForTimeout(3000);
    }
  }

  async fillFinancialInstituteArabicName(name: string) {
    await this.adminProjectObjects.financialInstituteArabicNameInput.fill(name);
  }

  async fillFinancialInstituteEnglishName(name: string) {
    await this.adminProjectObjects.financialInstituteEnglishNameInput.fill(name);
  }

  async fillFinancialInstituteRealName(name: string) {
    await this.adminProjectObjects.financialInstituteRealNameInput.fill(name);
  }

  async clickFinancialInstituteSaveButton() {
    await this.adminProjectObjects.saveButton.click();
  }

  async expectFinancialInstituteSavedToast() {
    await expect(this.adminProjectObjects.financialInstituteSavedToast).toHaveText('تم الحفظ بنجاح!');
  }

  async clickAcceptButton() {
    await this.adminProjectObjects.accpetButton.click();
  }

  async validateSuccessToastMessageText(text: string) {
    await expect(this.adminProjectObjects.successToast.getByText(text), 'Success toast message is not preset').toBeVisible({ timeout: 120000 });
  }

  async expandProjectSettingsSection() {
    const settings = this.adminProjectObjects.settingsSectionHeading;
    await settings.waitFor({ state: 'visible', timeout: 20000 });
    await settings.click();
  }

  async activateMultipleBookingToggles() {
    const partnerMultipleBooking = this.adminProjectObjects.activateMultipleBookingToggleMob;
    const mobMultipleBooking = this.adminProjectObjects.activateMultipleBookingTogglePartner;
    await partnerMultipleBooking.waitFor({ state: 'visible', timeout: 20000 });
    await partnerMultipleBooking.click();
    await mobMultipleBooking.click();
  }

  async fillMaxBookingPerNonBene(maxBookings: string) {
    const maxBookingTextbox = this.adminProjectObjects.maxBookingsPerNonBeneInput;
    await maxBookingTextbox.waitFor({ state: 'visible', timeout: 20000 });
    await maxBookingTextbox.fill(maxBookings);
  }

  async enableShowRealEstateAdvisorSetting() {
    const enableShowRealEstateAdvisorToggle = this.adminProjectObjects.enableShowRealEstateAdvisorToggle;
    await enableShowRealEstateAdvisorToggle.waitFor({ state: 'visible', timeout: 20000 });
    const isChecked = await enableShowRealEstateAdvisorToggle.getAttribute('aria-checked');
    if (isChecked !== 'true') {
      await enableShowRealEstateAdvisorToggle.click();
    }
  }

  async disableShowRealEstateAdvisorSetting() {
    const enableShowRealEstateAdvisorToggle = this.adminProjectObjects.enableShowRealEstateAdvisorToggle;
    await enableShowRealEstateAdvisorToggle.waitFor({ state: 'visible', timeout: 20000 });
    const isChecked = await enableShowRealEstateAdvisorToggle.getAttribute('aria-checked');
    if (isChecked !== 'false') {
      await enableShowRealEstateAdvisorToggle.click();
    }
  }
}
