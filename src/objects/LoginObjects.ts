import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class LoginObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get acceptCookiesModal(): Locator {
    return this.page.locator("#acceptCookiesModal");
  }

  get acceptCookiesButton(): Locator {
    return this.page.getByRole("button", { name: "قبول ملفات تعريف الارتباط" });
  }

  get closeCookiesModal(): Locator {
    return this.page.locator(".svg-icon.icon-close-dark");
  }

  get modalBackdrop(): Locator {
    return this.page.locator('.modal-backdrop');
  }

  get loginButton(): Locator {
    return this.page.locator("//button [@aria-label='تسجيل الدخول']");
  }

  get continueWithNafathButton(): Locator {
    return this.page.getByRole("button", { name: "Login through Nafath نفاذ" });
  }

  get nafathIdInput(): Locator {
    return this.page.locator(
      "//input[@placeholder='مثال: 1000000000' or @placeholder='أدخل رقم هويتك هنا' or contains(@placeholder,'1000000000')]"
    );
  }

  get continueButton(): Locator {
    return this.page.locator("//button[normalize-space() = 'تسجيل الدخول عبر']");
  }

  get nafathPromptHeading(): Locator {
    return this.page.getByRole("heading", { name: "افتح تطبيق نفاذ" });
  }

  get newUserContinueButton(): Locator {
    return this.page.getByRole("button", { name: "موافقة واستمرار" });
  }

  get allowNotificationsButton(): Locator {
    return this.page.getByRole("button", { name: "Allow" });
  }

  get helloProfileText(): Locator {
    return this.page.locator(
      "//button[contains(@aria-label, 'مرحبًا') or contains(@aria-label, 'مرحبا') or contains(@aria-label, 'Hello') or contains(@aria-label, 'Welcome')]"
    );
  }
}
