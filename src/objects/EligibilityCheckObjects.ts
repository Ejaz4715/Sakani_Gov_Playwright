import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class EligibilityCheckObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get heading(): Locator {
    return this.page.getByRole('heading', { name: /Eligibility Check|فحص الأهلية/i }).first();
  }

  get stepIndicator(): Locator {
    return this.page.getByText(
      /Terms and Conditions|Acknowledgement|Verify Information|Financial Advisory/i,
    );
  }

  get termsHeading(): Locator {
    return this.page.getByRole('heading', { name: /Terms and Conditions/i }).first();
  }

  get agreeCheckbox(): Locator {
    return this.page.locator('#agreeTermsConditions');
  }

  get agreeButton(): Locator {
    return this.page.getByRole('button', {
      name: /Agree on the terms and conditions|الموافقة على الشروط/i,
    });
  }

  get backButton(): Locator {
    return this.page.getByRole('button', { name: /^\s*(Back|رجوع)\s*$/i }).first();
  }

  get startEligibilityServiceButton(): Locator {
    return this.page
      .getByRole('article')
      .filter({ has: this.eligibilityService })
      .getByRole('button', { name: 'ابدأ الخدمة', exact: true });
  }

  get servicesMenuButton(): Locator {
    return this.page.getByRole('button', { name: 'الخدمات' });
  }

  get serviceCatalogueMenuItem(): Locator {
    return this.page.getByText('كتالوج الخدمات');
  }

  get eligibilityService(): Locator {
    return this.page.getByText('فاحص الأهلية');
  }

  get startServiceButton(): Locator {
    return this.page.getByRole('button', { name: 'ابدأ الخدمة' });
  }

  get termsAcceptanceLabel(): Locator {
    return this.page.locator("//label[normalize-space() = 'أقر بأنني قرأت الشروط والأحكام وفهمتها وأوافق عليها']");
  }

  get submitButton(): Locator {
    return this.page.getByRole('button', { name: 'إرسال' });
  }
}
