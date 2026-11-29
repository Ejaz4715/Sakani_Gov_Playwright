import { Page, Locator, expect } from '@playwright/test';
import { BasePage, APP_READY_TIMEOUT } from './BasePage';
import { CookieConsent } from './components/CookieConsent';
import { UserLoginObjects } from '@objects/UserLoginObjects';

export class LoginPage extends BasePage {
  protected readonly path = '/auth/login';
  readonly cookies: CookieConsent;
  readonly userLoginObjects: UserLoginObjects;

  constructor(page: Page) {
    super(page);
    this.cookies = new CookieConsent(page);
    this.userLoginObjects = new UserLoginObjects(page);
  }

  get usernameInput(): Locator { return this.userLoginObjects.usernameInput; }
  get continueButton(): Locator { return this.userLoginObjects.continueButton; }
  get nafathButton(): Locator { return this.userLoginObjects.nafathButton; }
  get termsText(): Locator { return this.userLoginObjects.termsText; }
  get botChallenge(): Locator { return this.userLoginObjects.botChallenge; }
  get modalWindow(): Locator { return this.userLoginObjects.modalWindow; }
  get nafathModal(): Locator { return this.userLoginObjects.nafathModal; }
  get nafathModalIdInput(): Locator { return this.userLoginObjects.nafathModalIdInput; }
  get nafathModalContinue(): Locator { return this.userLoginObjects.nafathModalContinue; }
  get nafathPushHeading(): Locator { return this.userLoginObjects.nafathPushHeading; }
  get nafathChallengeNumber(): Locator { return this.userLoginObjects.nafathChallengeNumber; }
  get customerInfoHeading(): Locator { return this.userLoginObjects.customerInfoHeading; }
  get customerContactDetailsHeading(): Locator { return this.userLoginObjects.customerContactDetailsHeading; }

  async open(): Promise<void> {
    await this.gotoUntilReady(this.userLoginObjects.usernameInput);
    await this.cookies.accept();
  }

  async expectFormRendered(): Promise<void> {
    await expect(this.userLoginObjects.usernameInput).toBeVisible();
    await expect(this.userLoginObjects.continueButton).toBeVisible();
  }

  async enterIdentifier(identifier: string): Promise<void> {
    await this.userLoginObjects.usernameInput.fill(identifier);
  }
  async submitIdentifier(): Promise<void> {
    await expect(this.userLoginObjects.nafathButton).toBeEnabled();
    await this.userLoginObjects.nafathButton.click();
  }

  async continueWithId(identifier: string): Promise<void> {
    await this.enterIdentifier(identifier);
    await this.submitIdentifier();
  }

  async isBotChallengeVisible(timeout = 8000): Promise<boolean> {
    return this.userLoginObjects.botChallenge
      .first()
      .waitFor({ state: 'visible', timeout })
      .then(() => true)
      .catch(() => false);
  }

  async confirmNafathModal(): Promise<string> {
    await expect(this.userLoginObjects.nafathPushHeading).toBeVisible({ timeout: 60_000 });
    await expect(this.userLoginObjects.nafathChallengeNumber).toBeVisible({ timeout: 60_000 });
    const text = await this.userLoginObjects.nafathChallengeNumber.innerText();
    return (text.match(/\b(\d{1,3})\b/) ?? ['', ''])[1];
  }

  async waitForAuthenticated(timeout = 180_000): Promise<void> {
    await this.page.waitForURL((url) => !url.toString().includes('/authentication/login'), {
      waitUntil: 'commit',
      timeout,
    });
  }

  async login(identifier: string): Promise<void> {
    await this.open();
    await this.continueWithId(identifier);
    await this.confirmNafathModal();
    await this.waitForAuthenticated();
  }

  async confirmCustomerInformationIfShown(timeout = 10_000): Promise<void> {
    const shown = await this.userLoginObjects.customerInfoHeading
      .waitFor({ state: 'visible', timeout })
      .then(() => true)
      .catch(() => false);
    if (!shown) return;
    await this.userLoginObjects.continueButton.click();
  }
}
