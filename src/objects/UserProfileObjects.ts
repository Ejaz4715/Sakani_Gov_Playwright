import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class UserProfileObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get notifications(): Locator {
    return this.page.locator("//span[normalize-space() = 'Notifications']");
  }

  get notificationsCentre(): Locator {
    return this.page.getByText('Notification centre');
  }

  get sidebar(): Locator {
    return this.page.getByText('Dashboard', { exact: true }).first();
  }

  get startServiceButton(): Locator {
    return this.page.getByRole('button', { name: /Start service/i });
  }

  get profileHeading(): Locator {
    return this.page.getByRole('heading', { name: /^\s*(Profile|الملف الشخصي)\s*$/i });
  }

  get myInformationTab(): Locator {
    const name = /My Information|معلوماتي/i;
    return this.page
      .getByRole('tab', { name })
      .or(this.page.getByRole('link', { name }))
      .or(this.page.getByRole('button', { name }))
      .or(this.page.getByText(name, { exact: true }))
      .first();
  }

  get userInformationSection(): Locator {
    return this.page.getByText(/User information|معلومات المستخدم/i).first();
  }

  get contactInformationSection(): Locator {
    return this.page.getByText(/Contact information|معلومات التواصل/i).first();
  }

  get nameFieldLabel(): Locator {
    return this.page.getByText(/^(Name|Full name|الاسم)$/i).first();
  }

  get nationalIdFieldLabel(): Locator {
    return this.page.getByText(/National ID|Iqama ID|رقم الهوية/i).first();
  }

  get mobileFieldLabel(): Locator {
    return this.page.getByText(/Mobile number|Mobile|رقم الجوال/i).first();
  }

  get emailFieldLabel(): Locator {
    return this.page.getByText(/^(Email|البريد الإلكتروني)$/i).first();
  }

  get dateOfBirthFieldLabel(): Locator {
    return this.page.getByText(/Date of birth|Birth date|تاريخ الميلاد/i).first();
  }

  get contactUpdateDialog(): Locator {
    return this.page
      .getByRole('dialog')
      .filter({ hasText: /Update contact information|تحديث (معلومات|بيانات) التواصل/i })
      .first();
  }

  get contactMobileInput(): Locator {
    return this.contactUpdateDialog.getByPlaceholder(/555555555|mobile number/i);
  }

  get contactEmailInput(): Locator {
    return this.contactUpdateDialog.getByPlaceholder(/name@mail\.com|email address/i);
  }

  get saveContactButton(): Locator {
    return this.contactUpdateDialog.getByRole('button', { name: /Update|Save|تحديث|حفظ/i }).last();
  }

  get cancelContactButton(): Locator {
    return this.contactUpdateDialog.getByRole('button', { name: /Cancel|إلغاء/i });
  }

  get otpDialog(): Locator {
    return this.page
      .getByRole('dialog')
      .filter({ hasText: /verification code|one.time code|OTP|رمز التحقق/i })
      .last();
  }

  get otpInput(): Locator {
    return this.otpDialog.getByRole('textbox').first();
  }

  get otpVerifyButton(): Locator {
    return this.otpDialog.getByRole('button', { name: /Verify|Submit|تحقق|تأكيد/i }).last();
  }

  get emailVerificationNotice(): Locator {
    return this.page.getByText(
      /Email verification|Verify Email|email is not verified|توثيق البريد الإلكتروني|تأكيد البريد/i,
    ).first();
  }

  get emailVerificationFeedback(): Locator {
    return this.page.getByText(
      /verification (email|link|message).*(sent|send)|check your email|email.*verified|تم إرسال.*(بريد|تحقق)|تحقق من بريدك/i,
    ).first();
  }

  get profileBackButton(): Locator {
    return this.page
      .getByRole('button', { name: /^(Back|رجوع|عودة)$/i })
      .or(this.page.getByRole('link', { name: /^(Back|رجوع|عودة)$/i }))
      .first();
  }

  get verifyEmailButton(): Locator {
    return this.page.getByRole('button', { name: /Verify( Email)?|تأكيد البريد|توثيق/i });
  }

  get updateContactButton(): Locator {
    return this.page.getByRole('button', {
      name: /Update contact information|تحديث (معلومات|بيانات) التواصل/i,
    });
  }

  get walletHeading(): Locator {
    return this.page.getByRole('heading', { name: /^\s*Wallet\s*$/i });
  }

  get walletBalance(): Locator {
    // Supports both "SAR" and the older "SR" currency prefix.
    return this.page.getByRole('heading', { name: /^\s*SA?R\s*[\d,.]+\s*$/ }).first();
  }

  get withdrawButton(): Locator {
    return this.page.getByRole('button', { name: /^\s*(Withdraw|سحب)\s*$/i });
  }

  get balanceTab(): Locator {
    return this.page
      .getByRole('button', { name: /Balance & Transactions/i })
      .or(this.page.getByText('Balance & Transactions', { exact: true }))
      .first();
  }

  get bankAccountTab(): Locator {
    return this.page
      .getByRole('button', { name: /Bank account/i })
      .or(this.page.getByText('Bank account', { exact: true }))
      .first();
  }

  get advisoryHeading(): Locator {
    return this.page.getByRole('heading', { name: /Financial Advisory/i });
  }

  get updateFinancialInfoButton(): Locator {
    return this.page.getByRole('button', { name: /Update my financial information/i });
  }

  get overviewTab(): Locator {
    return this.page.getByText('Overview', { exact: true }).first();
  }

  get financingRequestsTab(): Locator {
    return this.page.getByText('Financing Requests', { exact: true }).first();
  }

  get paymentsHeading(): Locator {
    return this.page.getByRole('heading', { name: /Payments and transactions/i });
  }

  get previewInvoiceButton(): Locator {
    return this.page.getByRole('button', { name: /Preview invoice/i });
  }

  get previewReceiptButton(): Locator {
    return this.page.getByRole('button', { name: /Preview receipt/i });
  }

  get favoritesHeading(): Locator {
    return this.page.getByRole('heading', { name: /^\s*Favorites\s*$/i });
  }

  get registeredInterestsHeading(): Locator {
    return this.page.getByRole('heading', { name: /Registered interests/i });
  }

  get exploreMarketplaceButton(): Locator {
    return this.page
      .getByRole('button', { name: /Explore Marketplace/i })
      .or(this.page.getByRole('link', { name: /Explore Marketplace/i }))
      .first();
  }

  get companyBookingsHeading(): Locator {
    return this.page.getByRole('heading', { name: /Company Bookings/i });
  }

  get companyPaymentsHeading(): Locator {
    return this.page.getByRole('heading', { name: /Company Payments/i });
  }

  get bookingCard(): Locator {
    return this.page.locator('//app-booking-card-v5').first();
  }

  get invoiceCard(): Locator {
    return this.page.locator('//app-invoice-card-v5').first();
  }

  get firstButton(): Locator {
    return this.page.locator("//button[@aria-label='First page']");
  }

  tab(label: string): Locator {
    const pattern = new RegExp(`^\\s*${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
    return this.page
      .getByRole('link', { name: pattern })
      .or(this.page.getByRole('button', { name: pattern }))
      .or(this.page.getByText(pattern))
      .first();
  }

  get financialAdvisoryTab(): Locator {
    return this.page.locator("//app-profile-desktop-sidebar-item//span[normalize-space() = 'المستشار العقاري']");
  }

  get updateFinancialInformationButton(): Locator {
    return this.page.getByRole('tab', { name: 'نظرة عامة' });
  }
}
