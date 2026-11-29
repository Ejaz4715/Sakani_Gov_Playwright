import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class ProfileManagementObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get activities(): Locator {
    return this.page.locator("//span[contains(text(),'أنشطتي')]/../..");
  }

  get bookings(): Locator {
    return this.page.locator("//span[contains(text(),'الحجوزات')]/..");
  }

  get activeBookings(): Locator {
    return this.page.locator("//a[contains(text(),'نشطة')]");
  }

  get unit1Code(): Locator {
    return this.page.locator("//app-booking-list-by-status/div/div[1]/app-booking-card-v5/div/app-information-table-v5/div/div[3]/div/div[2]/div");
  }

  get unit2Code(): Locator {
    return this.page.locator("//app-booking-list-by-status/div/div[2]/app-booking-card-v5/div/app-information-table-v5/div/div[3]/div/div[2]/div");
  }

  get unit1Chckbox(): Locator {
    return this.page.locator("//app-booking-list-by-status/div/div[1]/app-booking-card-v5/div/div[2]/h5/div/app-checkbox/div/div/input");
  }

  get unit2CheckBox(): Locator {
    return this.page.locator("//app-booking-list-by-status/div/div[2]/app-booking-card-v5/div/div[2]/h5/div/app-checkbox/div/div/input");
  }

  get continueButton(): Locator {
    return this.page.locator("//button[contains(text(),' المتابعة')]");
  }

  get notBilledButton(): Locator {
    return this.page.locator("//a[contains(text(),'غير مدفوع')]");
  }

  get readyForSignButton(): Locator {
    return this.page.locator("//a[contains(text(),'جاهز للتوقيع')]");
  }

  get payBillsButton(): Locator {
    return this.page.locator("//button[contains(text(),'دفع الفواتير')]");
  }

  get successfulPaymentMessage(): Locator {
    return this.page.locator("//app-invoice-check-status/div/div/div/div/div[2]");
  }

  get projectCheckBox(): Locator {
    return this.page.locator("//app-smsc-booking-groupped-card/div/div/div[1]/div/app-checkbox/div/div/input");
  }

  get agreeOnAll(): Locator {
    return this.page.locator("//button[contains(text(),'الموافقة على الكل')]");
  }

  get verifyField(): Locator {
    return this.page.locator("#otpInput input:nth-child(1)");
  }

  get verifyButton(): Locator {
    return this.page.locator("//button[contains(text(),' تحقق ')]");
  }

  get successfulContractSignMessage(): Locator {
    return this.page.locator("//div[contains(text(),'تمت الموافقة على عقد البيع بنجاح. تفضل بزيارة تفاصيل حجوزاتي للوحدات.')]");
  }

  get allProjectsRadioButton(): Locator {
    return this.page.locator("app-toggle div > input");
  }

  get companies(): Locator {
    return this.page.locator("//span[contains(text(),'الشركات')]/../..");
  }

  get companyReservations(): Locator {
    return this.page.locator("//span[contains(text(),'حجوزات الشركة')]/..");
  }

  get companyUnitDetailsButton(): Locator {
    return this.page.locator("(//button[contains(text(),' عرض التفاصيل ')]/..)[1]");
  }

  get companyPayBillsButton(): Locator {
    return this.page.locator("//h6[contains(text(),'دفع رسوم الحجز')]");
  }

  get companyActiveBookings(): Locator {
    return this.page.locator("//a[contains(text(),'نشيط')]");
  }

  get companyUnitCards(): Locator {
    return this.page.locator("app-booking-card-v5");
  }

  get companyUnitCode(): Locator {
    return this.page.locator(".card-shadow div:nth-child(3) .field-value");
  }
}
