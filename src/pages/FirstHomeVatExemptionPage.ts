import { Page, expect } from '@playwright/test';
import { BasePage, APP_READY_TIMEOUT } from './BasePage';
import { FirstHomeVatExemptionObjects } from '@objects/FirstHomeVatExemptionObjects';

const ACTION_READY_TIMEOUT = 30_000;

export class FirstHomeVatExemptionPage extends BasePage {
  protected readonly path = '/realEstateTaxExemption';

  readonly objects: FirstHomeVatExemptionObjects;
  private readonly approvedBaseUrl: string;

  constructor(page: Page, approvedBaseUrl?: string) {
    super(page);
    this.objects = new FirstHomeVatExemptionObjects(page);
    this.approvedBaseUrl = (
      approvedBaseUrl ??
      process.env.BASE_URL ??
      'https://pre-sakani-fe.housingapps.sa'
    ).replace(/\/$/, '');
  }

  async ensureApprovedEnvironment(): Promise<void> {
    const currentUrl = this.page.url();
    expect(
      currentUrl.startsWith(this.approvedBaseUrl),
      `Blocked: navigated outside approved Pre-Prod host (${this.approvedBaseUrl}). Actual URL: ${currentUrl}`
    ).toBeTruthy();
  }

  async ensureLanguage(language: 'en' | 'ar'): Promise<void> {
    const expectedDir = language === 'en' ? 'ltr' : 'rtl';
    await expect(this.objects.languageToggleButton).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    const currentLang = (await this.objects.htmlRoot.getAttribute('lang')) ?? '';
    if (!currentLang.toLowerCase().startsWith(language)) {
      await this.objects.languageToggleButton.click();
    }
    await expect(this.objects.htmlRoot).toHaveAttribute('lang', new RegExp(`^${language}`, 'i'), {
      timeout: ACTION_READY_TIMEOUT,
    });
    await expect(this.objects.htmlRoot).toHaveAttribute('dir', expectedDir, {
      timeout: ACTION_READY_TIMEOUT,
    });
  }

  async openServicesCatalog(language: 'en' | 'ar'): Promise<void> {
    await this.page.goto(`${this.approvedBaseUrl}/services/service-catalog`, { waitUntil: 'load' });
    await this.ensureApprovedEnvironment();
    await expect(this.objects.catalogServiceCards.first()).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await this.ensureLanguage(language);
  }

  async openVatExemptionFromServices(language: 'en' | 'ar'): Promise<void> {
    const keyword = language === 'en' ? 'Real Estate Tax Exemption' : 'تحمل ضريبة التصرفات العقارية';
    await this.objects.catalogSearchInput.fill(keyword);
    await this.objects.catalogSearchButton.click();
    await expect(this.objects.vatServiceCatalogCard).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await this.objects.vatServiceCatalogStartButton.click();
    await expect(this.page).toHaveURL(/\/realEstateTaxExemption(?:\?|$)/, {
      timeout: ACTION_READY_TIMEOUT,
    });
    await this.ensureApprovedEnvironment();
    await this.expectVatHubLoaded(language);
  }

  async openVatExemptionHub(language: 'en' | 'ar'): Promise<void> {
    await this.page.goto(`${this.approvedBaseUrl}${this.path}`, { waitUntil: 'load' });
    await this.ensureApprovedEnvironment();
    await expect(this.objects.mainHeading).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await this.ensureLanguage(language);
    await this.expectVatHubLoaded(language);
  }

  async expectVatHubLoaded(language: 'en' | 'ar'): Promise<void> {
    const expectedHeading =
      language === 'en'
        ? /Real Estate Tax Exemption/i
        : /تحمل ضريبة التصرفات العقارية للمسكن الأول/;
    const expectedExemptionTitle =
      language === 'en' ? /Exemption certificate/i : /شهادة تحمل الضريبة/;
    const expectedInquiryTitle =
      language === 'en' ? /Inquiring about a certificate/i : /الاستعلام عن شهادة/;

    await expect(this.objects.mainHeading).toContainText(expectedHeading, {
      timeout: ACTION_READY_TIMEOUT,
    });
    await expect(this.objects.hubOptionCards).toHaveCount(2);
    await expect(this.objects.exemptionCertificateCardTitle).toContainText(expectedExemptionTitle);
    await expect(this.objects.inquiryCardTitle).toContainText(expectedInquiryTitle);
    await expect(this.objects.exemptionCertificateStartButton).toBeVisible();
    await expect(this.objects.inquiryStartButton).toBeVisible();
  }

  async openExemptionCertificateSection(language: 'en' | 'ar'): Promise<void> {
    await expect(this.objects.exemptionCertificateCard).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await this.objects.exemptionCertificateStartButton.click();
    await expect(this.page).toHaveURL(/\/realEstateTaxExemption\/exemptionCertificate/, {
      timeout: ACTION_READY_TIMEOUT,
    });
    await this.ensureApprovedEnvironment();
    await this.ensureLanguage(language);
  }

  async openCertificateInquirySection(language: 'en' | 'ar'): Promise<void> {
    await expect(this.objects.inquiryCard).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await this.objects.inquiryStartButton.click();
    await expect(this.page).toHaveURL(/\/realEstateTaxExemption\/certificateInquiry/, {
      timeout: ACTION_READY_TIMEOUT,
    });
    await this.ensureApprovedEnvironment();
    await this.ensureLanguage(language);
  }

  async expectCertificateStatusAndCheckedOnDisplayed(language: 'en' | 'ar'): Promise<void> {
    const expectedDetailsHeading = language === 'en' ? /Certificate details/i : /تفاصيل الشهادة/;
    const expectedStatusLabel = language === 'en' ? /^Status$/i : /^الحالة$/;
    const expectedCheckedOnLabel = language === 'en' ? /^Checked on$/i : /^تاريخ الفحص$/;
    const expectedCertNumberLabel = language === 'en' ? /^Certificate number$/i : /^رقم الشهادة$/;
    const validStatusPattern =
      language === 'en'
        ? /Active|Issued|Expired|Pending|Under process|Not issued|Not checked/i
        : /نشط|مصدرة|صادرة|منتهية|قيد المعالجة|قيد الانتظار|لم تصدر|لم يتم الفحص/;

    await expect(this.objects.certificateDetailsCard).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.certificateDetailsHeading).toContainText(expectedDetailsHeading);
    await expect(this.objects.statusFieldLabel).toContainText(expectedStatusLabel);
    await expect(this.objects.statusFieldValue).toContainText(validStatusPattern);
    await expect(this.objects.checkedOnFieldLabel).toContainText(expectedCheckedOnLabel);
    await expect(this.objects.checkedOnFieldValue).toHaveText(/^\d{2}\/\d{2}\/\d{4}$/);
    await expect(this.objects.certificateNumberFieldLabel).toContainText(expectedCertNumberLabel);
    await expect(this.objects.certificateNumberFieldValue).toBeVisible();
  }

  async expectExistingResultRedirectWithoutResubmitForm(language: 'en' | 'ar'): Promise<void> {
    const expectedAlertTitle =
      language === 'en'
        ? /Certificate is not issued|Certificate issued|Under process/i
        : /لم يتم إصدار الشهادة|تم إصدار الشهادة|قيد المعالجة/;

    await expect(this.objects.resultAlert).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.resultAlertTitle).toContainText(expectedAlertTitle);
    await expect(this.objects.resultAlertMessage).toContainText(/\S/);
    await this.expectCertificateStatusAndCheckedOnDisplayed(language);
    await expect(this.objects.requestForm).toHaveCount(0);
  }

  async openRequestExemptionForm(language: 'en' | 'ar'): Promise<void> {
    await expect(this.objects.requestAgainButton).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await this.objects.requestAgainButton.click();
    await expect(this.objects.requestForm).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.stepper).toBeVisible();
    const expectedStepLabel = language === 'en' ? /Personal info/i : /المعلومات الشخصية/;
    await expect(this.objects.activeStep).toContainText(expectedStepLabel);
  }

  async expectAutoFetchedNonEditableUserDetails(
    language: 'en' | 'ar',
    expectedNationalId: string
  ): Promise<void> {
    const expectedNameLabel = language === 'en' ? /^Name$/i : /^الاسم$/;
    const expectedIdLabel = language === 'en' ? /^ID number$/i : /^رقم الهوية$/;
    const expectedPhoneLabel = language === 'en' ? /^Phone number$/i : /^رقم الجوال$/;
    const expectedDobLabel = language === 'en' ? /^Date of birth$/i : /^تاريخ الميلاد$/;

    await expect(this.objects.formReadOnlyFields).toHaveCount(4);
    await expect(this.objects.formNameLabel).toContainText(expectedNameLabel);
    await expect(this.objects.formNameValue).toContainText(/\S/);
    await expect(this.objects.formNationalIdLabel).toContainText(expectedIdLabel);
    await expect(this.objects.formNationalIdValue).toHaveText(expectedNationalId);
    await expect(this.objects.formPhoneLabel).toContainText(expectedPhoneLabel);
    await expect(this.objects.formPhoneValue).toHaveText(/^(?:\+?966|0)?5\d{8}$/);
    await expect(this.objects.formDobLabel).toContainText(expectedDobLabel);
    await expect(this.objects.formDobValue).toHaveText(/^\d{2}\/\d{2}\/\d{4}$/);

    await expect(this.objects.formReadOnlyFieldEditableInputs).toHaveCount(0);
    await expect(this.objects.formInputs).toHaveCount(2);
  }

  async expectEmailAndMonthlyIncomeEditable(updatedEmail: string, monthlyIncome: string): Promise<void> {
    await expect(this.objects.formEmailInput).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.formEmailInput).toBeEnabled();
    await expect(this.objects.formEmailInput).toHaveValue(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);

    await this.objects.formEmailInput.fill(updatedEmail);
    await expect(this.objects.formEmailInput).toHaveValue(updatedEmail);

    await expect(this.objects.formMonthlyIncomeInput).toBeVisible();
    await expect(this.objects.formMonthlyIncomeInput).toBeEnabled();
    const formattedInitialIncome = Number(monthlyIncome).toLocaleString('en-US');
    await this.objects.formMonthlyIncomeInput.fill(monthlyIncome);
    await expect(this.objects.formMonthlyIncomeInput).toHaveValue(
      new RegExp(`^(${monthlyIncome}|${formattedInitialIncome})$`),
      { timeout: ACTION_READY_TIMEOUT }
    );
    await this.objects.formMonthlyIncomeInput.fill('18500');
    await expect(this.objects.formMonthlyIncomeInput).toHaveValue(/^(18500|18,500)$/, {
      timeout: ACTION_READY_TIMEOUT,
    });
  }

  async expectManualEntryForEmptyEmailAndMonthlyIncome(
    emailToEnter: string,
    monthlyIncome: string
  ): Promise<void> {
    await expect(this.objects.formEmailInput).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.formEmailInput).toBeEnabled();
    await this.objects.formEmailInput.fill('');
    await expect(this.objects.formEmailInput).toHaveValue('', { timeout: ACTION_READY_TIMEOUT });
    await this.objects.formEmailInput.fill(emailToEnter);
    await expect(this.objects.formEmailInput).toHaveValue(emailToEnter, {
      timeout: ACTION_READY_TIMEOUT,
    });

    await expect(this.objects.formMonthlyIncomeInput).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.formMonthlyIncomeInput).toBeEnabled();
    await expect(this.objects.formMonthlyIncomeInput).toHaveValue('', {
      timeout: ACTION_READY_TIMEOUT,
    });
    const formattedIncome = Number(monthlyIncome).toLocaleString('en-US');
    await this.objects.formMonthlyIncomeInput.fill(monthlyIncome);
    await expect(this.objects.formMonthlyIncomeInput).toHaveValue(
      new RegExp(`^(${monthlyIncome}|${formattedIncome})$`),
      { timeout: ACTION_READY_TIMEOUT }
    );
  }

  async proceedToDeclarationStep(language: 'en' | 'ar', monthlyIncome: string): Promise<void> {
    await expect(this.objects.formMonthlyIncomeInput).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    const formattedIncome = Number(monthlyIncome).toLocaleString('en-US');
    await this.objects.formMonthlyIncomeInput.fill(monthlyIncome);
    await expect(this.objects.formMonthlyIncomeInput).toHaveValue(
      new RegExp(`^(${monthlyIncome}|${formattedIncome})$`),
      { timeout: ACTION_READY_TIMEOUT }
    );
    await this.objects.formSubmitButton.click();

    const expectedStepLabel = language === 'en' ? /Declaration/i : /الإقرار/;
    await expect(this.objects.activeStep).toContainText(expectedStepLabel, {
      timeout: ACTION_READY_TIMEOUT,
    });
    await expect(this.objects.declarationCard).toBeVisible();
  }

  async expectDeclarationContentAndSubmit(language: 'en' | 'ar', expectedNationalId: string): Promise<void> {
    const expectedTitle =
      language === 'en' ? /Declaration of Not Owning a First Home/i : /إقرار بعدم تملك مسكن أول/;
    const expectedTermsSnippet =
      language === 'en'
        ? /do not currently own any existing residential property/i
        : /لا أملك حاليًا أي عقار سكني قائم/;
    const expectedSubmitLabel = language === 'en' ? /^Submit$/i : /^إرسال$/;

    await expect(this.objects.declarationTitle).toContainText(expectedTitle);
    await expect(this.objects.declarationDescription).toContainText(expectedNationalId);
    await expect(this.objects.declarationDescription).toContainText(expectedTermsSnippet);

    await expect(this.objects.declarationCheckboxLabel).toBeVisible();
    await this.objects.declarationCheckboxLabel.click();
    await expect(this.objects.declarationCheckboxInput).toBeChecked();

    await expect(this.objects.formSubmitButton).toBeVisible();
    await expect(this.objects.formSubmitButton).toBeEnabled();
    await expect(this.objects.formSubmitButton).toContainText(expectedSubmitLabel);
    await this.objects.formSubmitButton.click();

    await expect(this.page).toHaveURL(/\/realEstateTaxExemption(?:\?|$)/, {
      timeout: ACTION_READY_TIMEOUT,
    });
    await this.expectVatHubLoaded(language);
  }

  async expectInquiryFormDisplayed(language: 'en' | 'ar'): Promise<void> {
    const expectedHeading =
      language === 'en' ? /Inquiring about a certificate/i : /الاستعلام عن شهادة/;
    const expectedButtonText = language === 'en' ? /^Check$/i : /^تحقق$/;

    await expect(this.objects.mainHeading).toContainText(expectedHeading, {
      timeout: ACTION_READY_TIMEOUT,
    });
    await expect(this.objects.mainSubtitle).toContainText(/\S/);
    await expect(this.objects.inquiryForm).toBeVisible();
    await expect(this.objects.inquiryNationalIdInput).toBeVisible();
    await expect(this.objects.inquiryNationalIdInput).toBeEnabled();
    await expect(this.objects.inquiryCertificateNumberInput).toBeVisible();
    await expect(this.objects.inquiryCertificateNumberInput).toBeEnabled();
    await expect(this.objects.inquirySubmitButton).toBeVisible();
    await expect(this.objects.inquirySubmitButton).toContainText(expectedButtonText);
  }

  async submitCertificateInquiry(nationalId: string, certificateNumber: string): Promise<void> {
    await this.objects.inquiryNationalIdInput.fill(nationalId);
    await expect(this.objects.inquiryNationalIdInput).toHaveValue(nationalId);
    await this.objects.inquiryCertificateNumberInput.fill(certificateNumber);
    await expect(this.objects.inquiryCertificateNumberInput).toHaveValue(certificateNumber);
    await this.objects.inquirySubmitButton.click();
  }

  async expectInquiryAvailableCertificateDetails(
    language: 'en' | 'ar',
    expectedNationalId: string,
    expectedCertificateNumber: string
  ): Promise<void> {
    const expectedHeading = language === 'en' ? /Certificate details/i : /تفاصيل الشهادة/;
    const expectedTag =
      language === 'en'
        ? /The ID holder has an available certificate/i
        : /صاحب الهوية لديه شهادة متاحة/;
    const expectedBeneficiaryLabel = language === 'en' ? /^Beneficiary Name$/i : /^اسم المستفيد$/;
    const expectedIdLabel = language === 'en' ? /^ID number$/i : /^رقم الهوية$/;
    const expectedCertLabel = language === 'en' ? /^Certificate number$/i : /^رقم الشهادة$/;
    const expectedIssueDateLabel = language === 'en' ? /^Issue date$/i : /^تاريخ الإصدار$/;

    await expect(this.objects.inquiryResultCard).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.inquiryResultHeading).toContainText(expectedHeading);
    await expect(this.objects.inquiryResultStatusTag).toContainText(expectedTag);
    await expect(this.objects.inquiryResultBeneficiaryLabel).toContainText(expectedBeneficiaryLabel);
    await expect(this.objects.inquiryResultBeneficiaryValue).toContainText(/\S/);
    await expect(this.objects.inquiryResultNationalIdLabel).toContainText(expectedIdLabel);
    await expect(this.objects.inquiryResultNationalIdValue).toHaveText(expectedNationalId);
    await expect(this.objects.inquiryResultCertificateNumberLabel).toContainText(expectedCertLabel);
    await expect(this.objects.inquiryResultCertificateNumberValue).toContainText(expectedCertificateNumber);
    await expect(this.objects.inquiryResultIssueDateLabel).toContainText(expectedIssueDateLabel);
    await expect(this.objects.inquiryResultIssueDateValue).toHaveText(/^\d{2}\/\d{2}\/\d{4}$/);
  }

  async expectInquiryCertificateNotFound(language: 'en' | 'ar'): Promise<void> {
    const expectedHeading = language === 'en' ? /Certificate details/i : /تفاصيل الشهادة/;
    const expectedTag =
      language === 'en'
        ? /doesn.t belong to same person|not found/i
        : /لا ينتمي إلى نفس الشخص|لا توجد شهادة/;
    const expectedMessage =
      language === 'en'
        ? /Make sure that ID number and certificate number match user info/i
        : /تأكد من تطابق رقم الهوية ورقم الشهادة مع معلومات المستخدم/;

    await expect(this.objects.inquiryResultCard).toBeVisible({ timeout: ACTION_READY_TIMEOUT });
    await expect(this.objects.inquiryResultHeading).toContainText(expectedHeading);
    await expect(this.objects.inquiryResultStatusTag).toContainText(expectedTag);
    await expect(this.objects.inquiryResultMessage).toContainText(expectedMessage);
  }

  async expectVatServiceNotListedInCatalog(): Promise<void> {
    await expect(
      this.objects.vatServiceCatalogCard,
      'First Home VAT Exemption service should not be listed in Services Catalog for a non-eligible user'
    ).toHaveCount(0, { timeout: 10_000 });
  }

  async expectVatServiceBlockedOnDirectUrl(language: 'en' | 'ar'): Promise<void> {
    await this.page.goto(`${this.approvedBaseUrl}${this.path}`, { waitUntil: 'load' });
    await this.ensureApprovedEnvironment();
    await expect(this.objects.mainHeading).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await this.ensureLanguage(language);

    const expectedRestrictionPattern =
      language === 'en'
        ? /not eligible|service not available|not available/i
        : /غير مؤهل|غير مستحق|الخدمة غير متاحة|غير متاحة/;

    await expect(
      this.objects.mainContent,
      'Direct URL to First Home VAT Exemption should restrict access and display an ineligibility or unavailability message for a non-eligible user'
    ).toContainText(expectedRestrictionPattern, { timeout: 10_000 });
  }
}
