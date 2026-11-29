import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class RegistrationObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get nationalIdInputfield(): Locator {
    return this.page.getByRole('textbox', { name: 'e.g:' });
  }

  get mobilePhoneInputfield(): Locator {
    return this.page.getByRole('textbox', { name: 'مثال: 555555555' });
  }

  get emailInputfield(): Locator {
    return this.page.getByRole('textbox', { name: 'مثال: name@mail.com' });
  }

  get otpInput(): Locator {
    return this.page.getByRole('textbox', { name: 'أدخل رمز التحقق' });
  }

  get otpVerifyButton(): Locator {
    return this.page.getByRole('button', { name: 'تحقق', exact: true });
  }

  get otp1(): Locator {
    return this.page.locator("//input[@autocomplete='one-time-code'][1]");
  }

  get otp2(): Locator {
    return this.page.locator("//input[@autocomplete='one-time-code'][2]");
  }

  get otp3(): Locator {
    return this.page.locator("//input[@autocomplete='one-time-code'][3]");
  }

  get otp4(): Locator {
    return this.page.locator("//input[@autocomplete='one-time-code'][4]");
  }

  get continueButton(): Locator {
    return this.page.getByRole('button', { name: 'التالي' });
  }

  get explorePropertiesButton(): Locator {
    return this.page.getByRole('button', { name: 'استكشاف الخصائص' });
  }

  get termsAndConditionsCheckbox(): Locator {
    return this.page.getByRole('checkbox', { name: 'أقر بأنني قرأت وفهمت ووافقت على الشروط والأحكام' });
  }

  get termsAndConditionsCheckboxLabel(): Locator {
    return this.termsAndConditionsCheckbox.locator('xpath=..');
  }

  get eligibilityCheckButton(): Locator {
    return this.page.getByRole('button', { name: 'تحقق من حالة الاستحقاق' });
  }

  get eligibilityTermsCheckbox(): Locator {
    return this.page.getByRole('checkbox', { name: 'أؤكد قراءة وفهم الشروط والأحكام والموافقة عليها' });
  }

  get acceptTermsButton(): Locator {
    return this.page.getByRole('button', { name: 'أوافق على الشروط والأحكام' });
  }

  get firstCheckbox(): Locator {
    return this.page.locator("//label[@for='eligibility-question-0_1']");
  }

  get secondCheckbox(): Locator {
    return this.page.locator("//label[@for='eligibility-question-1_1']");
  }

  get thirdCheckbox(): Locator {
    return this.page.locator("//label[@for='eligibility-question-2_1']");
  }

  get currentRegion(): Locator {
    return this.page.locator("//label[normalize-space() = 'منطقة السكن الحالية']/parent::div/descendant::input");
  }

  get riyadhOption(): Locator {
    return this.page.locator("(//div[normalize-space() = 'الرياض'])[1]");
  }

  get currentCity(): Locator {
    return this.page.locator("//label[normalize-space() = 'مدينة السكن الحالية']/parent::div/descendant::input");
  }

  get shaqraOption(): Locator {
    return this.page.locator("(//div[normalize-space() = 'شقراء'])[1]");
  }

  get preferredRegion(): Locator {
    return this.page.locator("//label[normalize-space() = 'المنطقة المفضلة']/parent::div/descendant::input");
  }

  get makkahOption(): Locator {
    return this.page.locator("(//div[normalize-space() = 'مكة المكرمة'])[2]");
  }

  get preferredCity(): Locator {
    return this.page.locator("//label[normalize-space() = 'المدينة المفضلة']/parent::div/descendant::input");
  }

  get jeddahOption(): Locator {
    return this.page.locator("(//div[normalize-space() = 'جدة'])[1]");
  }

  get preferredDistrict(): Locator {
    return this.page.locator("//label[normalize-space() = 'الحي المفضل']/parent::div/descendant::input");
  }

  get districtOption(): Locator {
    return this.page.locator("(//div[normalize-space() = 'البلد'])[1]");
  }

  get currentLivingStatus(): Locator {
    return this.page.locator("//label[normalize-space() = 'حالة السكن الحالي']/following-sibling::div[1]");
  }

  get rentalHouseOption(): Locator {
    return this.page.locator("(//div[normalize-space() = 'بيت إيجار'])[1]");
  }

  get ownHouseOption(): Locator {
    return this.page.locator("(//div[normalize-space() = 'بيت ملك])[1]");
  }

  get confirmButton(): Locator {
    return this.page.getByRole('button', { name: 'تأكيد' });
  }

  get eligibilitySuccessMessage(): Locator {
    return this.page.locator("//div[normalize-space () = 'تهانينا! أنت مؤهل للدعم السكني.'] | //div[normalize-space () = 'تهانينا، أنت الآن مستحق للدعم السكني!']");
  }

  get notEligibilitySuccessMessage(): Locator {
    return this.page.locator("//div[normalize-space () = 'عذرًا، أنت غير مؤهل لاستحقاق الدعم']");
  }

  get guardianId(): Locator {
    return this.page.locator("//input[@formcontrolname='guardian_nin']");
  }

  get guardianDob(): Locator {
    return this.page.locator("//app-hijri-datepicker[@formcontrolname='guardian_dob']/descendant::input[1]");
  }

  get fatherId(): Locator {
    return this.page.locator("//input[@formcontrolname='nin_father']");
  }

  get fatherDob(): Locator {
    return this.page.locator("//app-hijri-datepicker[@formcontrolname='dob_father']/descendant::input[1]");
  }

  get motherId(): Locator {
    return this.page.locator("//input[@formcontrolname='nin_mother']");
  }

  get motherDob(): Locator {
    return this.page.locator("//app-hijri-datepicker[@formcontrolname='dob_mother']/descendant::input[1]");
  }
}
