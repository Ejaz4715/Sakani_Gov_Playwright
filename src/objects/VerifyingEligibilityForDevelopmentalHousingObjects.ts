import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class VerifyingEligibilityForHevelopmentalHousingObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get developmentalHousingEligibilityLink(): Locator {
    return this.page.getByRole("link", { name: "التحقق من الاستفادة من الإسكان التنموي" });
  }

  get nationalIdInputfield(): Locator {
    return this.page.getByRole("textbox");
  }

  get checkStatusButton(): Locator {
    return this.page.getByRole("button", { name: "التحقق من الحالة" });
  }

  get WrongNationalIdMessage(): Locator {
    return this.page.getByText('رقم هوية غير صحيح');
  }

  get WrongIdMessage(): Locator {
    return this.page.getByText('لا يوجد نتائج');
  }
}
