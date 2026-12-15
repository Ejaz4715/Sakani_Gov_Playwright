import { LoginObjects } from '@objects/LoginObjects';
import { loginWithNafathViaApi } from '@pages/api helper/LoginApiHelper';
import { expect, Page } from '@playwright/test';
export class LoginPage {
  page: Page;
  readonly objects: LoginObjects;

  constructor(page: Page) {
    this.page = page;
    this.objects = new LoginObjects(page);
  }

  async gotoHomePage(url: string) {
    await this.page.goto(`${url.replace(/\/$/, '')}/?lang=en`, { waitUntil: 'commit' });
  }

  async acceptCookies() {
    const acceptCookiesButton = this.objects.acceptCookiesButton.filter({ visible: true }).first();
    await acceptCookiesButton.click();

    // The cookie modal fades out; wait for it and its backdrop so they don't block the next click
    await this.objects.acceptCookiesModal
      .waitFor({ state: 'hidden', timeout: 15000 })
      .catch(() => { });
    await this.objects.modalBackdrop
      .waitFor({ state: 'detached', timeout: 15000 })
      .catch(() => { });
  }

  async openLogin() {
    await this.page.waitForLoadState('networkidle');
    const loginBtn = this.objects.loginButton;
    await loginBtn.waitFor({ state: 'visible', timeout: 2000 });
    await loginBtn.click();
  }

  async loginWithNafath(nationalId: string) {
    const nafathInput = this.objects.nafathIdInput.first();
    await nafathInput.waitFor({ state: 'visible', timeout: 30_000 });
    await nafathInput.click();
    await nafathInput.fill(nationalId);

    const continueButton = this.objects.continueButton;
    await continueButton.waitFor({ state: 'visible', timeout: 30_000 });
    await continueButton.click();
  }

  async waitForNafathPromptToDisappear() {
    const nafathPrompt = this.objects.nafathPromptHeading;
    await nafathPrompt.waitFor({ state: 'visible', timeout: 60_000 });
    await nafathPrompt.waitFor({ state: 'hidden', timeout: 120_000 });
    await this.objects.helloProfileText.waitFor({ state: 'visible', timeout: 30_000 });
  }

  async continueNewUserPopup() {
    const newUserContinueButton = this.objects.newUserContinueButton;
    if (await newUserContinueButton.isVisible().catch(() => false)) {
      await this.page.waitForTimeout(300);
      await newUserContinueButton.click({ force: true });
    }
  }

  async handlePushNotificationPopup() {
    const allowNotificationsButton = this.objects.allowNotificationsButton;

    try {
      await allowNotificationsButton.waitFor({
        state: 'visible',
        timeout: 5000,
      });
      await allowNotificationsButton.click({ force: true });
    } catch {
      // Notification popup not present; continue with the flow.
    }
  }

  async apiUserLogin(nationalId: string) {
    const cookieVisible = await this.objects.acceptCookiesButton
      .filter({ visible: true })
      .first()
      .isVisible()
      .catch(() => false);
    if (cookieVisible) {
      await this.acceptCookies();
    }
    await this.openLogin();
    await this.loginWithNafath(nationalId);
    await loginWithNafathViaApi(nationalId, {
      context: this.page.context(),
      page: this.page,
    });
    await this.page.reload({ waitUntil: 'load' });
    await expect(this.objects.helloProfileText).toBeVisible({ timeout: 30_000 });
  }
}
