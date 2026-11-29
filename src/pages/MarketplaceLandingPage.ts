
const path = require("path");
import { expect, Page } from '@playwright/test';
import { MarketplaceLandingObjects } from '@objects/MarketplaceLandingObjects'
import { EligibilityCheckObjects } from '@objects/EligibilityCheckObjects';

export class MarketplaceLandingPage {
  page: Page;
  DEFAULT_TIMEOUT=30_000
  readonly marketplaceObjects: MarketplaceLandingObjects;
  readonly eligibilityCheckObjects: EligibilityCheckObjects;

  constructor(page: Page) {
    this.page = page;
    this.marketplaceObjects = new MarketplaceLandingObjects(page);
    this.eligibilityCheckObjects = new EligibilityCheckObjects(page);
  }
  async click(locator: any ) {
    await locator.click();
  }
  async check(locator: any) {
    await locator.check();
  }
  async openSearch() {
    await this.click(this.marketplaceObjects.searchButton);
  }

  async searchForProject(projectName: string) {
    const searchInput = this.marketplaceObjects.searchInput;
    await searchInput.fill(projectName);
    const projectResult = this.marketplaceObjects.projectResultByName(projectName)
    await this.click(projectResult);
  }

  async clickSearchedResultIfTextMatches(expectedText: string) {
    const searchInput = this.marketplaceObjects.searchInput;
    await searchInput.fill(expectedText);
    const searchedResult = this.marketplaceObjects.searchedResutl;
    await expect(searchedResult).toHaveText(expectedText);
    await searchedResult.click();
  }

  async openReadyMadeUniy() {
        const readyMadeUnitCard = this.marketplaceObjects.readyMadeUnitCard.first();

        await expect(readyMadeUnitCard).toBeVisible({ timeout: 90000 });
        await readyMadeUnitCard.click();
    }
  async openResidentialUnit() {
    const unit = this.marketplaceObjects.residentialUnitCard;
    await unit.waitFor({ state: "visible", timeout: 30000 });
    await unit.click();
  }

  async expandProfileDropDownMenu(){
    await this.page.waitForTimeout(1000);
    const profileMenu = this.marketplaceObjects.profileDropDown;
    if (await profileMenu.isVisible().catch(() => false)) {
      await profileMenu.click();
    }
  }

  async openServicesPage() {
    await this.page.goto('/app/user-profile/dashboard/overview?lang=en', { waitUntil: 'commit' });
    await expect(this.page).toHaveURL(/\/app\/user-profile\/dashboard\/overview/, { timeout: 90_000 });
  }

  async clickOnNews() {
    await this.page.keyboard.press('PageDown');
    await this.marketplaceObjects.news.waitFor({state: "visible",timeout:this.DEFAULT_TIMEOUT});
    await this.marketplaceObjects.news.click();
    await this.page.waitForTimeout(3000);
  }

  async clickOnServices(){
    await this.marketplaceObjects.services.waitFor({state: "visible",timeout:this.DEFAULT_TIMEOUT});
    await this.marketplaceObjects.services.click();
    await this.page.waitForTimeout(3000);
  }

  async clickOnAllServices(){
    await this.marketplaceObjects.allServicesButton.waitFor({state: "visible",timeout:this.DEFAULT_TIMEOUT});
    await this.marketplaceObjects.allServicesButton.click();
    await this.page.waitForTimeout(3000);
  }

  async clickOnEligibilityCheckerLink(){
    await this.marketplaceObjects.eligibilityCheckerLink.waitFor({state: "visible",timeout:this.DEFAULT_TIMEOUT});
    await this.marketplaceObjects.eligibilityCheckerLink.click();
    await this.page.waitForTimeout(3000);
  }

  async clickOnRealStateTaxExemptionLink(){
    await this.marketplaceObjects.realStateTaxExemptionLink.waitFor({state: "visible",timeout:this.DEFAULT_TIMEOUT});
    await this.marketplaceObjects.realStateTaxExemptionLink.click();
    await this.page.waitForTimeout(3000);

  }

  async clickOnFinancialAdvisoryLink(){
    await this.marketplaceObjects.financialAdvisoryLink.waitFor({state: "visible",timeout:this.DEFAULT_TIMEOUT});
    await this.marketplaceObjects.financialAdvisoryLink.click();
    await this.page.waitForTimeout(3000);

  }

  async clickOnTermsAndConditionsLink(){
    await this.page.keyboard.press('PageDown');
    await this.marketplaceObjects.termsAndConditionsLink.waitFor({state: "visible",timeout:this.DEFAULT_TIMEOUT});
    await this.marketplaceObjects.termsAndConditionsLink.click();
    await this.page.waitForTimeout(3000);

  }

  async clickOnExecutiveRegulationLink(){
    await this.page.keyboard.press('PageDown');
    await this.marketplaceObjects.executiveRegulationLink.waitFor({state: "visible",timeout:this.DEFAULT_TIMEOUT});
    await this.marketplaceObjects.executiveRegulationLink.click();
    await this.page.waitForTimeout(3000);

  }

  async clickOnSupportAndHelpLink(){
    await this.page.keyboard.press('PageDown');
    await this.marketplaceObjects.supportAndHelpLink.waitFor({state: "visible",timeout:this.DEFAULT_TIMEOUT});
    await this.marketplaceObjects.supportAndHelpLink.click();
    await this.page.waitForTimeout(3000);

  }

  async clickOnSupportAndHelpFAQLink() {
    await this.page.keyboard.press('PageDown');
    await this.marketplaceObjects.supportAndHelpFAQLink.waitFor({
      state: "visible",
      timeout: this.DEFAULT_TIMEOUT
    });
    await this.marketplaceObjects.supportAndHelpFAQLink.click();
    await this.page.waitForTimeout(3000);
  }

  async clickOnOffPlanProjectsProductLink() {
    await this.marketplaceObjects.offPlanProjectsProductLink.waitFor({
      state: "visible",
      timeout: this.DEFAULT_TIMEOUT
    });
    await this.marketplaceObjects.offPlanProjectsProductLink.click();
    await this.page.waitForTimeout(3000);
  }

  async clickOnReadyUnitsProductLink() {
    await this.marketplaceObjects.readyUnitsProductLink.waitFor({
      state: "visible",
      timeout: this.DEFAULT_TIMEOUT
    });
    await this.marketplaceObjects.readyUnitsProductLink.click();
    await this.page.waitForTimeout(3000);
  }

  async clickOnLandsProductLink() {
    await this.marketplaceObjects.landsProductLink.waitFor({
      state: "visible",
      timeout: this.DEFAULT_TIMEOUT
    });
    await this.marketplaceObjects.landsProductLink.click();
    await this.page.waitForTimeout(3000);
  }

  async isOffPlanProductPageVisible() {
    await this.marketplaceObjects.offPlanProductHeaderText.waitFor({
      state: "visible",
      timeout: this.DEFAULT_TIMEOUT
    });
    return await this.marketplaceObjects.offPlanProductHeaderText.isVisible();
  }

  async isReadyUnitsProductPageVisible() {
    await this.marketplaceObjects.readyUnitProductHeaderText.waitFor({
      state: "visible",
      timeout: this.DEFAULT_TIMEOUT
    });
    return await this.marketplaceObjects.readyUnitProductHeaderText.isVisible();
  }

  async isLandsProductPageVisible() {
    await this.marketplaceObjects.landsProductHeaderText.waitFor({
      state: "visible",
      timeout: this.DEFAULT_TIMEOUT
    });
    return await this.marketplaceObjects.landsProductHeaderText.isVisible();
  }

  async searchFor(searchQuery:string){
    await this.marketplaceObjects.searchTextField.waitFor({state: "visible",timeout:this.DEFAULT_TIMEOUT});
    await this.marketplaceObjects.searchTextField.fill(searchQuery);
    await this.marketplaceObjects.searchIcon.click();
  }

  async isSearchResultsCardVisible(){
    await this.marketplaceObjects.searchResultsCard.waitFor({state: "visible",timeout:this.DEFAULT_TIMEOUT});
    return await this.marketplaceObjects.searchResultsCard.isVisible();
  }

  async getSearchResultsCardText(){
    await this.marketplaceObjects.searchResultsCardText.waitFor({state: "visible",timeout:this.DEFAULT_TIMEOUT});
    return await this.marketplaceObjects.searchResultsCardText.textContent();
  }

  async clickFinancingShowMore() {
    await this.marketplaceObjects.financingShowMore.click();
  }

  async expectUpdateProjectNameIsVisible(name: string) {
    const bankName = this.marketplaceObjects.financingProjectName(name);
    await expect (bankName, "The update bank is not present in the project details page").toBeVisible({timeout: 20000});
  }

    async clickServicesMenu(): Promise<void> {
      const servicesMenu = this.eligibilityCheckObjects.servicesMenuButton;
      await servicesMenu.waitFor({ state: 'visible' });
      await servicesMenu.click();
    }
  
    async selectServiceCatalogue(): Promise<void> {
      const catalogueItem = this.eligibilityCheckObjects.serviceCatalogueMenuItem;
      await catalogueItem.waitFor({ state: 'visible' });
      await catalogueItem.click();
    }

}
