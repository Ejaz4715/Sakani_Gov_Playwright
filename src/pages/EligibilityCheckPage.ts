import { Page, Locator, expect } from '@playwright/test';
import { BasePage, APP_READY_TIMEOUT } from './BasePage';
import { EligibilityCheckObjects } from '@objects/EligibilityCheckObjects';

/**
 * Eligibility Check wizard — `/app/eligibility/check`
 *
 * Reached from "Get started" on `/services/check-eligibility`. Four steps:
 *   1. Terms and Conditions  — a single consent checkbox gates the continue button
 *   2. Acknowledgement
 *   3. Verify Information
 *   4. Financial Advisory
 *
 * Step 1's continue control is disabled until `#agreeTermsConditions` is ticked,
 * which is the wizard's only client-side gate that can be asserted without
 * submitting a real eligibility assessment against the beneficiary record.
 */
export class EligibilityCheckPage extends BasePage {
  protected readonly path = '/app/eligibility/check';

  readonly eligibilityObjects: EligibilityCheckObjects;

  constructor(page: Page) {
    super(page);
    this.eligibilityObjects = new EligibilityCheckObjects(page);
  }

  async open(): Promise<void> {
    await this.gotoUntilReady(this.eligibilityObjects.agreeCheckbox);
  }

  async expectLoaded(): Promise<void> {
    await expect(this.eligibilityObjects.heading).toBeVisible({ timeout: APP_READY_TIMEOUT });
    await expect(this.eligibilityObjects.agreeCheckbox).toBeAttached();
  }

  /** Step labels rendered by the wizard's progress indicator. */
  async stepLabels(): Promise<string[]> {
    return this.page.evaluate(() => {
      const visible = (e: Element) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };
      const known = [
        'Terms and Conditions',
        'Acknowledgement',
        'Verify Information',
        'Financial Advisory',
      ];
      const found = [...document.querySelectorAll('*')]
        .filter((e) => visible(e) && e.children.length === 0)
        .map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim());
      return known.filter((k) => found.includes(k));
    });
  }

  async clickStartEligibilityService(): Promise<void> {
    const startButton = this.eligibilityObjects.startEligibilityServiceButton;
    await startButton.waitFor({ state: 'visible' });
    await startButton.click();
  }

  async acceptTermsCheckbox(): Promise<void> {
    const termsLabel = this.eligibilityObjects.termsAcceptanceLabel;
    await termsLabel.waitFor({ state: 'visible' });
    await termsLabel.click();
  }

  async clickSubmit(): Promise<void> {
    const submitBtn = this.eligibilityObjects.submitButton;
    await submitBtn.waitFor({ state: 'visible' });
    await submitBtn.click();
  }

  async openEligibilityAndSubmitTerms(): Promise<void> {
    await this.clickStartEligibilityService();
    await this.acceptTermsCheckbox();
    await this.clickSubmit();
  }
}
