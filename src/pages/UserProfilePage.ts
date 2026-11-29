import { Page, Locator, expect } from '@playwright/test';
import { BasePage, APP_READY_TIMEOUT } from './BasePage';
import { PROFILE_ROUTES } from '@data/testData';
import { UserProfileObjects } from '@objects/UserProfileObjects';

/**
 * The account portal's non-Activities pages
 * (`/app/user-profile/...`: dashboard, my information, wallet, financial
 * advisory, payments, favorites, registered interests).
 *
 * These pages share one shell — left navigation, a page heading and a tabbed
 * content area — so a single page object covers them, with a small named
 * locator per page for the controls that differ. Splitting them into seven
 * classes would duplicate the shell handling without adding clarity.
 *
 * The left navigation is built from Angular routerLinks with **no `href`**, so
 * the pages are opened by direct URL rather than by clicking the sidebar. That
 * also keeps each test independent.
 */
export class UserProfilePage extends BasePage {
  protected path: string = PROFILE_ROUTES.dashboard;

  readonly userProfileObjects: UserProfileObjects;

  constructor(page: Page) {
    super(page);
    this.userProfileObjects = new UserProfileObjects(page);
  }

  /** Open one of the profile routes and wait for its own readiness signal. */
  async openRoute(route: string, ready: Locator): Promise<void> {
    this.path = route;
    await this.gotoUntilReady(ready, route);
  }

  async openNotifications(): Promise<void> {
    await this.userProfileObjects.notifications.click();
  }

  async expectNotificationsCentreVisible(): Promise<void> {
    await expect(this.userProfileObjects.notificationsCentre).toBeVisible({ timeout: 20000 });
  }

  async openDashboard(): Promise<void> {
    await this.openRoute(PROFILE_ROUTES.dashboard, this.userProfileObjects.startServiceButton.first());
  }

  async openMyInformation(): Promise<void> {
    await this.openRoute(PROFILE_ROUTES.myInformation, this.userProfileObjects.profileHeading);
  }

  async clickMyInformationTab(): Promise<void> {
    await this.userProfileObjects.myInformationTab.click();
  }

  async expectProfilePageDisplayed(): Promise<void> {
    await expect(this.userProfileObjects.profileHeading).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await expect(this.userProfileObjects.myInformationTab).toBeVisible();
  }

  async expectMyInformationTabVisible(): Promise<void> {
    await expect(this.userProfileObjects.myInformationTab).toBeVisible();
  }

  async expectUserInformationDisplayed(expectedNationalId?: string): Promise<void> {
    const objects = this.userProfileObjects;
    await expect(objects.profileHeading).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await expect(objects.userInformationSection).toBeVisible();
    await expect(objects.nameFieldLabel).toBeVisible();
    await expect(objects.nationalIdFieldLabel).toBeVisible();
    await expect(objects.dateOfBirthFieldLabel).toBeVisible();
    if (expectedNationalId) {
      await expect(this.page.getByText(expectedNationalId, { exact: true })).toBeVisible();
    }
  }

  async expectContactInformationDisplayed(): Promise<void> {
    const objects = this.userProfileObjects;
    await expect(objects.contactInformationSection).toBeVisible();
    await expect(objects.mobileFieldLabel).toBeVisible();
    await expect(objects.emailFieldLabel).toBeVisible();
    await expect(this.page.getByText(/(?:\+?966\s?)?5\d{8}/).first()).toBeVisible();
    await expect(this.page.getByText(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i).first()).toBeVisible();
  }

  async openContactUpdateDialog(): Promise<void> {
    await this.userProfileObjects.updateContactButton.click();
    await expect(this.userProfileObjects.contactUpdateDialog).toBeVisible();
  }

  async expectUpdateContactButtonVisible(): Promise<void> {
    await expect(this.userProfileObjects.contactInformationSection).toBeVisible();
    await expect(this.userProfileObjects.updateContactButton).toBeVisible();
  }

  async fillContactMobile(value: string): Promise<void> {
    await this.userProfileObjects.contactMobileInput.fill(value);
  }

  async expectContactMobileValue(value: string): Promise<void> {
    await expect(this.userProfileObjects.contactMobileInput).toHaveValue(value);
  }

  async fillContactEmail(value: string): Promise<void> {
    await this.userProfileObjects.contactEmailInput.fill(value);
  }

  async expectContactUpdateInvalid(): Promise<void> {
    await expect(this.userProfileObjects.saveContactButton).toBeDisabled();
  }

  async submitContactUpdate(): Promise<void> {
    await this.userProfileObjects.saveContactButton.click();
  }

  async submitEmptyOtp(): Promise<void> {
    await expect(this.userProfileObjects.otpDialog).toBeVisible();
    await expect(this.userProfileObjects.otpInput).toBeEmpty();
    await expect(this.userProfileObjects.otpVerifyButton).toBeDisabled();
  }

  async cancelContactUpdate(): Promise<void> {
    await this.userProfileObjects.cancelContactButton.click();
    await expect(this.userProfileObjects.contactUpdateDialog).toBeHidden();
  }

  async requestEmailVerification(): Promise<void> {
    await this.userProfileObjects.verifyEmailButton.click();
    await expect(
      this.userProfileObjects.emailVerificationFeedback.or(this.userProfileObjects.otpDialog),
    ).toBeVisible();
  }

  async expectEmailVerificationNotice(): Promise<void> {
    await expect(this.userProfileObjects.emailVerificationNotice).toBeVisible();
  }

  async goBackToPreviousPage(): Promise<void> {
    await this.userProfileObjects.profileBackButton.click();
  }

  async isEmailVerificationAvailable(): Promise<boolean> {
    return this.userProfileObjects.verifyEmailButton.isVisible();
  }

  async displayedContactDetails(): Promise<{ mobile: string; email: string }> {
    const mobile = await this.page.getByText(/(?:\+?966\s?)?5\d{8}/).first().textContent();
    const email = await this.page.getByText(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i).first().textContent();
    return { mobile: mobile?.trim() ?? '', email: email?.trim() ?? '' };
  }

  async expectContactDetailsUnchanged(
    before: { mobile: string; email: string },
  ): Promise<void> {
    const after = await this.displayedContactDetails();
    expect(after).toEqual(before);
  }

  /** A status/section tab by visible label, within any profile page. */
  tab(label: string): Locator {
    return this.userProfileObjects.tab(label);
  }

  /** Labels from the given set that are actually rendered. */
  async visibleTabLabels(expected: readonly string[]): Promise<string[]> {
    return this.page.evaluate(
      (labels) => {
        const visible = (e: Element) => {
          const r = e.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        };
        const found = [...document.querySelectorAll('a, button, li, [role="tab"]')].filter(visible).map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim());
        return labels.filter((l) => found.includes(l));
      },
      [...expected]
    );
  }

  /** Every left-navigation label currently rendered. */
  async sidebarLabels(): Promise<string[]> {
    return this.page.evaluate(() => {
      const visible = (e: Element) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };
      const known = ['Dashboard', 'My information', 'My Wallet', 'Financial Advisory', 'Activities', 'Preferences', 'Payment and transactions', 'Favorites', 'Help & support', 'Logout'];
      const found = [...document.querySelectorAll('a, li, button')].filter(visible).map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim());
      return known.filter((k) => found.includes(k));
    });
  }

  async expectHeading(heading: Locator): Promise<void> {
    await expect(heading).toBeVisible({ timeout: APP_READY_TIMEOUT });
  }

  async clickFinancialAdvisorySideMenu() {
    const tab = this.userProfileObjects.financialAdvisoryTab;
    await tab.waitFor({ state: 'visible', timeout: 20000 });
    await tab.click();
  }

  async validateThePresenceOfPurchasingPower() {
    const power = this.userProfileObjects.updateFinancialInformationButton;
    await expect(power, 'Purchasing power is not available').toBeVisible({ timeout: 20000 });
  }
}
