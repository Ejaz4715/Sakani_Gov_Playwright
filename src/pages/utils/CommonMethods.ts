import { expect, Locator, Page } from '@playwright/test';
type Element =
  | { readonly xpath: string }
  | {
      readonly role: Parameters<Page['getByRole']>[0];
      readonly name: string;
      readonly exact?: boolean;
    }
  | {
      readonly text: string;
      readonly exact?: boolean;
    };
export class CommonMethods {
  page: Page;
  constructor(page: Page) {
    this.page = page;
  }
  private getElement(elementObject: Element): Locator {
    return 'xpath' in elementObject
      ? this.page.locator(elementObject.xpath)
      : 'role' in elementObject
        ? this.page.getByRole(elementObject.role, {
            name: elementObject.name,
            exact: elementObject.exact,
          })
        : this.page.getByText(elementObject.text, {
            exact: elementObject.exact,
          });
  }
  /**
   * Clicks on a locator if it is visible.
   * @param elementObject The page object describing the element to click.
   * @param options Timeout options.
   */
  async clickIfVisible(elementObject: Element, options: { timeout?: number } = {}) {
    const element = this.getElement(elementObject);
    try {
      await element.waitFor({ state: 'visible', timeout: options.timeout ?? 5000 });
    } catch (error) {
      if (error instanceof Error && error.name === 'TimeoutError') {
        return;
      }
      throw error;
    }
    await element.click(options);
  }

  private async getFirstVisibleMatch(elementObject: Element, description: string): Promise<Locator> {
    const visibleMatches = this.getElement(elementObject).filter({
      visible: true,
    });
    await expect(visibleMatches.first(), `Expected at least one visible ${description}`).toBeVisible();

    const visibleCount = await visibleMatches.count();
    if (visibleCount === 0) {
      throw new Error(`No visible ${description} found`);
    }

    return visibleMatches.first();
  }

  async clickElement(elementObject: Element) {
    const element = this.getElement(elementObject);

    await element.waitFor({ state: 'visible' });
    await element.click();
  }

  async hoverElement(elementObject: Element) {
    const element = this.getElement(elementObject);

    await element.waitFor({ state: 'visible' });
    await element.hover();
  }

  async verifyElementVisible(elementObject: Element) {
    const element = this.getElement(elementObject);

    await expect(element).toBeVisible();
  }
  async verifyElementNotVisible(elementObject: Element) {
    const element = this.getElement(elementObject);

    await expect(element).not.toBeVisible();
  }

  async verifyEitherElementVisible(firstElement: Element, secondElement: Element) {
    const first = this.getElement(firstElement);
    const second = this.getElement(secondElement);

    await expect.poll(async () => (await first.isVisible()) || (await second.isVisible())).toBe(true);
  }

  async fill(inputField: Element, value: string) {
    const input = this.getElement(inputField);
    await expect(input).toBeVisible();
    await input.fill(value);
  }

  async press(inputField: Element, key: Parameters<Locator['press']>[0]) {
    const input = this.getElement(inputField);
    await expect(input).toBeVisible();
    await input.press(key);
  }

  async uploadFile(inputField: Element, file: Parameters<Locator['setInputFiles']>[0]) {
    const input = this.getElement(inputField);
    await input.setInputFiles(file);
  }

  getLocator(locatorDefinition: any) {
    if (locatorDefinition.xpath) {
      return this.page.locator(locatorDefinition.xpath);
    }

    if (locatorDefinition.text) {
      return this.page.getByText(locatorDefinition.text, {
        exact: locatorDefinition.exact,
      });
    }

    return this.page.getByRole(locatorDefinition.role, {
      name: locatorDefinition.name,
      exact: locatorDefinition.exact,
    });
  }

  async selectDropdownOption(dropdownObject: Element, optionObject: Element | readonly Element[]) {
    const dropdowns = this.getElement(dropdownObject).filter({ visible: true });
    await expect(dropdowns.first(), 'Expected at least one visible dropdown').toBeVisible();
    const dropdownCount = await dropdowns.count();

    if (dropdownCount === 0) {
      throw new Error('No visible dropdowns found');
    }

    if (Array.isArray(optionObject) && optionObject.length !== dropdownCount) {
      throw new Error(`Expected ${dropdownCount} dropdown options, received ${optionObject.length}`);
    }

    for (let index = 0; index < dropdownCount; index++) {
      const dropdown = dropdowns.nth(index);
      await dropdown.waitFor({ state: 'visible' });
      await dropdown.click();

      const selectedOptionObject = Array.isArray(optionObject) ? optionObject[index] : optionObject;
      const option = await this.getFirstVisibleMatch(selectedOptionObject, 'dropdown option');
      await option.click();
    }

    return dropdownCount;
  }

  async fillAllMatchingFields(fieldObject: { readonly xpath: string }, value: string | readonly string[]) {
    const fields = this.page.locator(fieldObject.xpath);
    const fieldCount = await fields.count();

    if (fieldCount === 0) {
      throw new Error(`No fields found for selector: ${fieldObject.xpath}`);
    }

    if (Array.isArray(value) && value.length !== fieldCount) {
      throw new Error(`Expected ${fieldCount} values for matching fields, received ${value.length}`);
    }

    for (let index = 0; index < fieldCount; index++) {
      const field = fields.nth(index);
      await field.waitFor({ state: 'visible' });
      await field.fill(Array.isArray(value) ? value[index] : value);
    }
    return fieldCount;
  }

  async userLogin(nationalId: string) {
    await this.page.waitForLoadState('networkidle');
  }
}
