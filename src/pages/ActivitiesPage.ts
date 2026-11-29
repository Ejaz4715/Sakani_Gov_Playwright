import { Page, Locator, expect } from '@playwright/test';
import { BasePage, APP_READY_TIMEOUT } from './BasePage';
import { ActivityModule } from '@data/testData';
import { ActivitiesObjects } from '@objects/ActivitiesObjects';

/**
 * Generic page object for the account portal's **Activities** modules
 * (`/app/user-profile/my-activities/...`).
 *
 * All thirteen modules share one layout — a heading, a row of status tabs and
 * either a list of request cards or a module-specific empty state — so they are
 * driven by one page object parameterised with an `ActivityModule` descriptor
 * from test data, rather than thirteen near-identical classes.
 *
 * The portal's left navigation uses Angular routerLinks with no `href`, so these
 * modules are reached by direct URL. That is also what makes each test
 * independent.
 */
export class ActivitiesPage extends BasePage {
  protected readonly path: string;

  readonly module: ActivityModule;
  readonly activitiesObjects: ActivitiesObjects;

  constructor(page: Page, module: ActivityModule) {
    super(page);
    this.activitiesObjects = new ActivitiesObjects(page);
    this.module = module;
    this.path = module.path;
  }

  get heading(): Locator {
    return this.activitiesObjects.heading(this.module);
  }

  get emptyState(): Locator {
    return this.activitiesObjects.emptyState(this.module);
  }

  async open(): Promise<void> {
    await this.gotoUntilReady(this.activitiesObjects.heading(this.module));
  }

  async expectLoaded(): Promise<void> {
    await expect(this.activitiesObjects.heading(this.module)).toBeVisible({ timeout: APP_READY_TIMEOUT });
  }

  /** A status tab by its visible label. */
  tab(label: string): Locator {
    return this.activitiesObjects.tab(label);
  }

  /** Every tab label currently rendered, filtered to the module's expected set. */
  async visibleTabLabels(): Promise<string[]> {
    const expected = this.module.tabs;
    if (!expected.length) return [];
    return this.page.evaluate((labels) => {
      const visible = (e: Element) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };
      const found = [...document.querySelectorAll('a, [role="tab"], li, button')]
        .filter(visible)
        .map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim());
      return labels.filter((l) => found.includes(l));
    }, [...expected]);
  }

  async selectTab(label: string): Promise<void> {
    await this.tab(label).click({ force: true });
    await this.waitForListing();
  }

  /**
   * Block until the module has resolved to either a populated list or its empty
   * state. The heading renders well before the request data arrives, so
   * asserting immediately after `expectLoaded` races the fetch.
   *
   * This reads the rendered text rather than matching container classes: the
   * app's generated class names (`...card...`) also appear on hidden navigation
   * elements, so a class-based locator resolves to an invisible node and never
   * settles.
   */
  async waitForListing(timeout = 60_000): Promise<void> {
    await expect
      .poll(async () => this.listingState(), {
        timeout,
        message: `${this.module.label} listing never settled`,
      })
      .not.toBe('loading');
  }

  /** Whether the module currently shows data, an empty state, or is still loading. */
  async listingState(): Promise<'empty' | 'populated' | 'loading'> {
    return this.page.evaluate((emptyText) => {
      const normalise = (s: string) => s.replace(/\s+/g, ' ').replace(/['']/g, "'").trim();
      const text = normalise(document.body.innerText || '');

      if (emptyText && text.includes(normalise(emptyText))) return 'empty';
      if (/no .{0,40}(found|yet)|don't have any|لا توجد|لا يوجد/i.test(text)) return 'empty';
      // Request rows always expose a status or a details action.
      if (/View details|View auction|Product type|Unit code|Booking date|Status/i.test(text)) {
        return 'populated';
      }
      return 'loading';
    }, this.module.emptyText ?? null);
  }

  async isEmpty(): Promise<boolean> {
    return (await this.listingState()) === 'empty';
  }

  /** A module-level action button, e.g. "Create request" or "Start Online Lending". */
  action(name: string | RegExp): Locator {
    return this.activitiesObjects.action(name);
  }
}
