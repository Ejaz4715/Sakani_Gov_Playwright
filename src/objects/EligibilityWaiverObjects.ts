import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class EligibilityWaiverObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get waiverServiceCard(): Locator {
    return this.page.getByText('التنازل عن الأهلية');
  }

  get undoWaiverServiceCard(): Locator {
    return this.page.getByText('التراجع عن التنازل');
  }

  get startServiceButton(): Locator {
    return this.page.getByRole('button', { name: 'ابدأ الخدمة', exact: true });
  }

  get startWaiverServiceButton(): Locator {
    return this.page
      .getByRole('article')
      .filter({ has: this.waiverServiceCard })
      .getByRole('button', { name: 'ابدأ الخدمة', exact: true });
  }

  get startUndoWaiverServiceButton(): Locator {
    return this.page
      .getByRole('article')
      .filter({ has: this.undoWaiverServiceCard })
      .getByRole('button', { name: 'ابدأ الخدمة', exact: true });
  }

  get nextButton(): Locator {
    return this.page.locator("//button[normalize-space()='التالي']");
  }

  get waiverAssigneeRadioButton(): Locator {
    return this.page.locator("//input[@type='radio']/parent::label");
  }

  get yearDropdown(): Locator {
    return this.page.locator("//div[@class='yearsSelect']/child::div");
  }

  get dobInput(): Locator {
    return this.page.locator("//label[normalize-space() = 'تاريخ الميلاد']/following-sibling::div/child::input");
  }

  yearsListOptions(value: string | number): Locator {
    return this.page.locator(`//div[@role='listbox']/child::div[@data-value='${value}']`);
  }

  get monthsButton(): Locator {
    return this.page.locator("//div[@class='rmdp-header-values']/child::span[1]");
  }

  get monthsTable(): Locator {
    return this.page.locator("//div[@class='rmdp-month-picker']/descendant::span");
  }

  get daysTable(): Locator {
    return this.page.locator("//div[@class='rmdp-day-picker ']/descendant::div[contains(@aria-label, 'Choose') and not(contains(@class, 'deactive'))]");
  }

  get submitButton(): Locator {
    return this.page.locator("//button[normalize-space()='إرسال']");
  }

  get agreesTermsAndCOnditionCheckbox(): Locator {
    return this.page.locator("//label[normalize-space() = 'أؤكد التنازل عن استحقاقي للدعم السكني']");
  }

  get otpCode(): Locator {
    return this.page.locator("//input[@placeholder='أدخل رمز التحقق']");
  }

  get closeButtonRatingPopup(): Locator {
    return this.page.locator("//button[contains(text(), 'إلغاء')]");
  }

  get waivedSuccessfulMessage(): Locator {
    return this.page.locator("//h2[normalize-space()='تم تقديم طلب التنازل بنجاح']");
  }

  get undoReasonRadioButton(): Locator {
    return this.page.locator("//label[@for='undoReason_1']");
  }

  get undoWaiveAgreementCheckbox(): Locator {
    return this.page.locator("//label[normalize-space() = 'تأكيد الاستمرار في التراجع عن التنازل عن استحقاق الدعم السكني']");
  }

  get undoWaivedSuccessfulMessage(): Locator {
    return this.page.getByText('تم إكمال طلبك.');
  }

  get verifyButton(): Locator {
    return this.page.locator("//div[contains (@class, 'Footer')]//button[contains(text(), 'تحقق')]");
  }

  get doneButton(): Locator {
    return this.page.locator("//button[normalize-space() = 'تم']");
  }

  get confirmButton(): Locator {
    return this.page.locator("//button[normalize-space()='تأكيد']");
  }
}
