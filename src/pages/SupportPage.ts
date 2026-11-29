import { Page, Locator, expect } from '@playwright/test';
import { BasePage, APP_READY_TIMEOUT } from './BasePage';
import { SupportObjects } from '@objects/SupportObjects';

/** Page actions and assertions for help, contact, terms, and not-found pages. */
export class SupportPage extends BasePage {
  protected readonly path = '/support-and-help/faqs';

  readonly supportObjects: SupportObjects;

  constructor(page: Page) {
    super(page);
    this.supportObjects = new SupportObjects(page);
  }

  get faqHeading(): Locator { return this.supportObjects.faqHeading; }
  get faqSearchInput(): Locator { return this.supportObjects.faqSearchInput; }
  get faqSearchButton(): Locator { return this.supportObjects.faqSearchButton; }
  get faqQuestions(): Locator { return this.supportObjects.faqQuestions; }
  get faqPagination(): Locator { return this.supportObjects.faqPagination; }
  get contactHeading(): Locator { return this.supportObjects.contactHeading; }
  get requestTypeInput(): Locator { return this.supportObjects.requestTypeInput; }
  get requestTypeControl(): Locator { return this.supportObjects.requestTypeControl; }
  get nationalIdInput(): Locator { return this.supportObjects.nationalIdInput; }
  get beneficiaryNameInput(): Locator { return this.supportObjects.beneficiaryNameInput; }
  get regionInput(): Locator { return this.supportObjects.regionInput; }
  get cityInput(): Locator { return this.supportObjects.cityInput; }
  get messageInput(): Locator { return this.supportObjects.messageInput; }
  get sendButton(): Locator { return this.supportObjects.sendButton; }
  get helpfulYes(): Locator { return this.supportObjects.helpfulYes; }
  get helpfulNo(): Locator { return this.supportObjects.helpfulNo; }
  get notFoundImage(): Locator { return this.supportObjects.notFoundImage; }
  get notFoundHeading(): Locator { return this.supportObjects.notFoundHeading; }
  get notFoundHomeButton(): Locator { return this.supportObjects.notFoundHomeButton; }
  get homePageHeading(): Locator { return this.supportObjects.homePageHeading; }
  get termsHeading(): Locator { return this.supportObjects.termsHeading; }
  get introductionHeading(): Locator { return this.supportObjects.introductionHeading; }
  get cookiesLink(): Locator { return this.supportObjects.cookiesLink; }
  get cookiesHeading(): Locator { return this.supportObjects.cookiesHeading; }
  get contactChannelHeadings(): Locator { return this.supportObjects.contactChannelHeadings; }
  get unifiedNumberLink(): Locator { return this.supportObjects.unifiedNumberLink; }
  get contactEmailLink(): Locator { return this.supportObjects.contactEmailLink; }
  get whatsappLink(): Locator { return this.supportObjects.whatsappLink; }

  async openFaqs(): Promise<void> {
    await this.gotoUntilReady(this.supportObjects.faqHeading, '/support-and-help/faqs');
  }

  async openNotFound(): Promise<void> {
    await this.gotoUntilReady(this.supportObjects.notFoundHeading, '/not-found-for-test');
  }

  async openTerms(): Promise<void> {
    await this.gotoUntilReady(this.supportObjects.termsHeading, '/terms');
  }

  async openContactUs(): Promise<void> {
    await this.gotoUntilReady(this.supportObjects.contactHeading, '/support-and-help/contact-us');
  }

  async openHelpAndSupport(): Promise<void> {
    await this.gotoUntilReady(this.supportObjects.homePageHeading, '/');
    await this.supportObjects.footerContactLink.click();
    await expect(this.supportObjects.contactHeading.first()).toBeVisible({
      timeout: APP_READY_TIMEOUT,
    });
  }

  async confirmContactHeadingIsPresent(): Promise<void> {
    await expect(this.supportObjects.contactHeading.first()).toBeVisible({
      timeout: APP_READY_TIMEOUT,
    });
  }

  async returnHomeFromNotFound(): Promise<void> {
    await this.supportObjects.notFoundHomeButton.click();
    await expect(this.supportObjects.homePageHeading).toBeVisible({
      timeout: APP_READY_TIMEOUT,
    });
  }

  async navigateToCookiesSection(): Promise<void> {
    await this.supportObjects.cookiesLink.click();
    await expect(this.page).toHaveURL(/#cookies$/);
    await expect(this.supportObjects.cookiesHeading).toBeVisible();
  }

  async expectFaqsLoaded(): Promise<void> {
    await expect(this.supportObjects.faqHeading.first()).toBeVisible({ timeout: APP_READY_TIMEOUT });
  }

  async expectContactLoaded(): Promise<void> {
    await expect(this.supportObjects.contactHeading.first()).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await expect(this.supportObjects.contactChannelHeadings).toHaveCount(6);
  }

  async expectNotFoundLoaded(): Promise<void> {
    await expect(this.supportObjects.notFoundImage).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await expect(this.supportObjects.notFoundHeading).toBeVisible();
    await expect(this.supportObjects.notFoundHomeButton).toBeVisible();
  }

  async expectTermsLoaded(): Promise<void> {
    await expect(this.supportObjects.termsHeading).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await expect(this.supportObjects.introductionHeading).toBeVisible();
  }

  async expectContactChannels(): Promise<void> {
    await expect(this.supportObjects.unifiedNumberLink).toBeVisible();
    await expect(this.supportObjects.contactEmailLink).toBeVisible();
    await expect(this.supportObjects.whatsappLink).toBeVisible();
  }

  async expectContactFeedback(): Promise<void> {
    await expect(this.supportObjects.helpfulYes).toBeVisible();
    await expect(this.supportObjects.helpfulNo).toBeVisible();
  }

  async searchFaqs(term: string): Promise<void> {
    await this.supportObjects.faqSearchInput.click();
    await this.supportObjects.faqSearchInput.fill(term);
    await this.supportObjects.faqSearchButton.click({ force: true });
    // The accordion re-renders in place; wait for the request to settle so the
    // caller reads the new result set rather than the previous one.
    await this.page.waitForLoadState('networkidle').catch(() => {});
  }

  /** Number of FAQ questions currently listed. */
  async faqCount(): Promise<number> {
    return this.supportObjects.faqQuestions.count();
  }

  /** Visible FAQ question texts on the current page. */
  async faqQuestionTexts(): Promise<string[]> {
    return this.supportObjects.faqQuestions.evaluateAll((els) =>
      els
        .map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .slice(0, 40),
    );
  }

  /**
   * Choose an option in a react-select dropdown by typing and taking the first
   * suggestion — the widget renders no native `<select>` to pick from.
   */
  async chooseReactSelect(input: Locator, text: string): Promise<void> {
    await input.click({ force: true });
    await input.fill(text);
    const option = this.supportObjects.reactSelectOption;
    await option.waitFor({ state: 'visible', timeout: 30_000 });
    await option.click({ force: true });
  }
}
