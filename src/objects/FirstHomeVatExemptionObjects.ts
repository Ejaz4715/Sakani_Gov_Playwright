import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class FirstHomeVatExemptionObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get htmlRoot(): Locator {
    return this.page.locator('//html');
  }

  get mainContent(): Locator {
    return this.page.locator('//main');
  }

  get privacyAgreeButton(): Locator {
    return this.page
      .locator("//button[normalize-space(.)='موافقة واستمرار' or normalize-space(.)='Agree and continue']")
      .first();
  }

  // Shared Header & Page Shell
  get languageToggleButton(): Locator {
    return this.page.locator("//button[@aria-label='تبديل اللغة' or @aria-label='Switch language']").first();
  }

  get mainHeading(): Locator {
    return this.page.locator('//main//header//h1').first();
  }

  get mainSubtitle(): Locator {
    return this.page.locator('//main//header//p').first();
  }

  // Services Catalog
  get catalogSearchInput(): Locator {
    return this.page.locator("//main//*[@role='search']//input").first();
  }

  get catalogSearchButton(): Locator {
    return this.page.locator("//main//*[@role='search']/ancestor::div[.//button][1]//button").first();
  }

  get catalogServiceCards(): Locator {
    return this.page.locator("//main//*[@role='article']");
  }

  get vatServiceCatalogCard(): Locator {
    return this.page
      .locator(
        "//main//*[@role='article'][.//div[@class='titleContainer' and (contains(.,'Real Estate Tax Exemption') or contains(.,'تحمل ضريبة التصرفات العقارية'))]]"
      )
      .first();
  }

  get vatServiceCatalogStartButton(): Locator {
    return this.vatServiceCatalogCard.locator("xpath=.//div[@class='actionsButtonsContainer']//button[last()]");
  }

  // VAT Exemption Hub (/realEstateTaxExemption)
  get hubOptionCards(): Locator {
    return this.page.locator("//main//section//*[@role='article']");
  }

  get exemptionCertificateCard(): Locator {
    return this.page.locator("xpath=(//main//section//*[@role='article'])[1]");
  }

  get exemptionCertificateCardTitle(): Locator {
    return this.exemptionCertificateCard.locator("xpath=.//div[@class='titleContainer']");
  }

  get exemptionCertificateCardStatusTag(): Locator {
    return this.exemptionCertificateCard.locator("xpath=.//div[contains(@class,'dgaui_tag')]");
  }

  get exemptionCertificateStartButton(): Locator {
    return this.exemptionCertificateCard.locator("xpath=.//div[@class='actionsButtonsContainer']//button");
  }

  get inquiryCard(): Locator {
    return this.page.locator("xpath=(//main//section//*[@role='article'])[2]");
  }

  get inquiryCardTitle(): Locator {
    return this.inquiryCard.locator("xpath=.//div[@class='titleContainer']");
  }

  get inquiryStartButton(): Locator {
    return this.inquiryCard.locator("xpath=.//div[@class='actionsButtonsContainer']//button");
  }

  // Exemption Certificate Result View (/realEstateTaxExemption/exemptionCertificate)
  get resultAlert(): Locator {
    return this.page.locator("//main//section//div[@role='alert']").first();
  }

  get resultAlertTitle(): Locator {
    return this.resultAlert.locator("xpath=.//div[@class='leadText']");
  }

  get resultAlertMessage(): Locator {
    return this.resultAlert.locator("xpath=.//div[@class='helpText']");
  }

  get certificateDetailsCard(): Locator {
    return this.page.locator("//main//section//div[@role='article']").first();
  }

  get certificateDetailsHeading(): Locator {
    return this.certificateDetailsCard.locator('xpath=.//h2').first();
  }

  get statusFieldLabel(): Locator {
    return this.certificateDetailsCard.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__label')])[1]"
    );
  }

  get statusFieldValue(): Locator {
    return this.certificateDetailsCard.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__value')])[1]"
    );
  }

  get checkedOnFieldLabel(): Locator {
    return this.certificateDetailsCard.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__label')])[2]"
    );
  }

  get checkedOnFieldValue(): Locator {
    return this.certificateDetailsCard.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__value')])[2]"
    );
  }

  get certificateNumberFieldLabel(): Locator {
    return this.certificateDetailsCard.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__label')])[3]"
    );
  }

  get certificateNumberFieldValue(): Locator {
    return this.certificateDetailsCard.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__value')])[3]"
    );
  }

  get requestAgainButton(): Locator {
    return this.certificateDetailsCard.locator("xpath=.//div[contains(@class,'ActionRow')]//button").first();
  }

  // Request Exemption Multi-Step Form (Step 1: Personal Info, Step 2: Declaration)
  get stepper(): Locator {
    return this.page.locator("//main//div[contains(@class,'dgaui_progressIndicator')]").first();
  }

  get activeStep(): Locator {
    return this.stepper.locator("xpath=.//div[@aria-current='step']").first();
  }

  get requestForm(): Locator {
    return this.page.locator('//main//form').first();
  }

  get formReadOnlyFields(): Locator {
    return this.requestForm.locator("xpath=.//div[contains(@class,'DataField') and contains(@class,'__field')]");
  }

  get formReadOnlyFieldEditableInputs(): Locator {
    return this.formReadOnlyFields.locator('xpath=.//input | .//textarea');
  }

  get formNameLabel(): Locator {
    return this.requestForm.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__label')])[1]"
    );
  }

  get formNameValue(): Locator {
    return this.requestForm.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__value')])[1]"
    );
  }

  get formNationalIdLabel(): Locator {
    return this.requestForm.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__label')])[2]"
    );
  }

  get formNationalIdValue(): Locator {
    return this.requestForm.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__value')])[2]"
    );
  }

  get formPhoneLabel(): Locator {
    return this.requestForm.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__label')])[3]"
    );
  }

  get formPhoneValue(): Locator {
    return this.requestForm.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__value')])[3]"
    );
  }

  get formDobLabel(): Locator {
    return this.requestForm.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__label')])[4]"
    );
  }

  get formDobValue(): Locator {
    return this.requestForm.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__value')])[4]"
    );
  }

  get formInputs(): Locator {
    return this.requestForm.locator('xpath=.//input');
  }

  get formEmailInput(): Locator {
    return this.requestForm.locator("xpath=.//input[@type='email']").first();
  }

  get formMonthlyIncomeInput(): Locator {
    return this.requestForm.locator("xpath=.//input[@inputmode='numeric']").first();
  }

  get formSubmitButton(): Locator {
    return this.requestForm.locator("xpath=.//button[@type='submit']").first();
  }

  // Step 2: Declaration
  get declarationCard(): Locator {
    return this.requestForm.locator("xpath=.//div[@role='article']").first();
  }

  get declarationTitle(): Locator {
    return this.declarationCard.locator("xpath=.//div[@class='titleContainer']");
  }

  get declarationDescription(): Locator {
    return this.declarationCard.locator("xpath=.//div[@class='descriptionContainer']");
  }

  get declarationCheckboxInput(): Locator {
    return this.requestForm.locator("xpath=.//input[@type='checkbox']").first();
  }

  get declarationCheckboxLabel(): Locator {
    return this.requestForm.locator("xpath=.//label[contains(@class,'dgaui_checkboxLabel')]").first();
  }

  // Certificate Inquiry Form (/realEstateTaxExemption/certificateInquiry)
  get inquiryForm(): Locator {
    return this.page.locator('//main//section//form').first();
  }

  get inquiryNationalIdInput(): Locator {
    return this.inquiryForm.locator("xpath=.//input[@inputmode='numeric']").first();
  }

  get inquiryCertificateNumberInput(): Locator {
    return this.inquiryForm.locator("xpath=.//input[not(@inputmode='numeric')]").first();
  }

  get inquirySubmitButton(): Locator {
    return this.inquiryForm.locator("xpath=.//button[@type='submit']").first();
  }

  get inquiryResultCard(): Locator {
    return this.page.locator("//main//section//div[@role='article']").first();
  }

  get inquiryResultHeading(): Locator {
    return this.inquiryResultCard.locator('xpath=.//h2').first();
  }

  get inquiryResultStatusTag(): Locator {
    return this.inquiryResultCard.locator("xpath=.//div[contains(@class,'dgaui_tag')]").first();
  }

  get inquiryResultMessage(): Locator {
    return this.inquiryResultCard.locator('xpath=.//p').first();
  }

  get inquiryResultBeneficiaryLabel(): Locator {
    return this.inquiryResultCard.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__label')])[1]"
    );
  }

  get inquiryResultBeneficiaryValue(): Locator {
    return this.inquiryResultCard.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__value')])[1]"
    );
  }

  get inquiryResultNationalIdLabel(): Locator {
    return this.inquiryResultCard.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__label')])[2]"
    );
  }

  get inquiryResultNationalIdValue(): Locator {
    return this.inquiryResultCard.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__value')])[2]"
    );
  }

  get inquiryResultCertificateNumberLabel(): Locator {
    return this.inquiryResultCard.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__label')])[3]"
    );
  }

  get inquiryResultCertificateNumberValue(): Locator {
    return this.inquiryResultCard.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__value')])[3]"
    );
  }

  get inquiryResultIssueDateLabel(): Locator {
    return this.inquiryResultCard.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__label')])[4]"
    );
  }

  get inquiryResultIssueDateValue(): Locator {
    return this.inquiryResultCard.locator(
      "xpath=(.//div[contains(@class,'DataField') and contains(@class,'__value')])[4]"
    );
  }
}
