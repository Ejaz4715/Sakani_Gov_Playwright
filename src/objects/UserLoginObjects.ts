import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class UserLoginObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get usernameInput(): Locator {
    return this.page.getByRole('textbox').first();
  }

  get continueButton(): Locator {
    return this.page
      .getByRole('button', { name: /تسجيل الدخول عبر نفاذ|Login with Nafath/i })
      .first();
  }

  get nafathButton(): Locator {
    return this.continueButton;
  }

  get termsText(): Locator {
    return this.page.getByText(/شروط الاستخدام وسياسة الخصوصية|Terms of Use and Privacy Policy/i);
  }

  get botChallenge(): Locator {
    return this.page.locator(
      'input[id^="cf-chl"], iframe[src*="challenges.cloudflare.com"], iframe[src*="/recaptcha/bframe"]',
    );
  }

  get modalWindow(): Locator {
    return this.page.locator('ngb-modal-window');
  }

  get nafathModal(): Locator {
    return this.page.getByText(/افتح تطبيق نفاذ|Open Nafath app/i).first();
  }

  get nafathModalIdInput(): Locator {
    return this.usernameInput;
  }

  get nafathModalContinue(): Locator {
    return this.nafathButton;
  }

  get nafathPushHeading(): Locator {
    return this.page.locator("//h1[text() = 'افتح تطبيق نفاذ']");
  }

  get nafathChallengeNumber(): Locator {
    return this.page.getByText(/^\d{1,3}$/).first();
  }

  get customerInfoHeading(): Locator {
    return this.page.getByRole('heading', { name: /تأكيد معلوماتك|Confirm your information/i });
  }

  get customerContactDetailsHeading(): Locator {
    return this.page.getByRole('heading', { name: /أضف تفاصيلك|Add your details/i });
  }
}
