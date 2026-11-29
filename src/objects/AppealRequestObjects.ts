import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class AppealRequestObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get appealRequestCard(): Locator {
    return this.page.locator("//p[text()=' طلب الاعتراض ']");
  }

  get reasonDropdownList(): Locator {
    return this.page.locator("//label[text()=' الرجاء تحديد مبرر: ']/ancestor::skn-select-v6/descendant::ng-select");
  }

  get reasonOption(): Locator {
    return this.page.locator("//div[@role='option'][1]");
  }

  get commentsTextarea(): Locator {
    return this.page.locator("//textarea[@formcontrolname='appeal_explanation']");
  }

  get nextButton(): Locator {
    return this.page.locator("//button[text()=' التالي ']");
  }

  get uploadNationalId(): Locator {
    return this.page.locator("//label[text()=' صورة من الهوية الوطنية ']/ancestor::skn-file-upload-v6/descendant::input");
  }

  get uploadImageFromFamilyCard(): Locator {
    return this.page.locator("//label[text()=' صورة من بطاقة العائلة ']/ancestor::skn-file-upload-v6/descendant::input");
  }

  get sendButton(): Locator {
    return this.page.locator("//button[text()=' إرسال ']");
  }

  get successfulMessage(): Locator {
    return this.page.locator("//p[text()='لقد تم تقديم طلبك']");
  }

  get closeButton(): Locator {
    return this.page.locator("//button[text()=' إلغاء ']");
  }

  get appealsLink(): Locator {
    return this.page.locator('a').filter({ hasText: 'الاعتراضات' });
  }

  get beneficiaryId(): Locator {
    return this.page.locator("//input[@formcontrolname='decrypted_national_id_number']");
  }

  get searchButton(): Locator {
    return this.page.locator("//button[text()=' بحث ']");
  }

  get searchResult(): Locator {
    return this.page.locator('//datatable-body-row');
  }

  get reassignButton(): Locator {
    return this.page.locator("//button[contains(text(),'إعادة تعيين')]");
  }

  get teamDropdownList(): Locator {
    return this.page.locator("//label[text()=' فريق ']/ancestor::app-nsar-dropdown/descendant::ng-select");
  }

  get teamOption(): Locator {
    return this.page.locator("//span[text()='فريق المدير']");
  }

  get userDropdownList(): Locator {
    return this.page.locator("//label[text()=' مستخدم ']/ancestor::app-nsar-dropdown/descendant::ng-select");
  }

  get userOption(): Locator {
    return this.page.locator("//span[text()='super_admin@test1-admin-sakani.housingapps.sa']");
  }

  get reassignPopUpButton(): Locator {
    return this.page.locator("(//button[contains(text(),'إعادة تعيين')])[2]");
  }

  get confirmButton(): Locator {
    return this.page.locator("//button[contains(text(),' تأكيد ')]");
  }

  get closePopUpButton(): Locator {
    return this.page.locator("(//button[contains(text(),'إغلاق')])[2]");
  }

  get closeButtonOfNote(): Locator {
    return this.page.locator("//button[contains(text(),'إغلاق')]");
  }

  get approveButton(): Locator {
    return this.page.locator("//button[contains(text(),'قبول')]");
  }

  get approvalPopupMessage(): Locator {
    return this.page.locator('//h3');
  }
}
