import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class MarketplaceLandingObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get searchButton(): Locator {
    return this.page.getByRole("button", { name: "بحث", exact: true });
  }

  get searchInput(): Locator {
    return this.page.getByRole("textbox", { name: "ماذا تبحث عنه؟ العقارات أو الخدمات أو الدعم" });
  }

  get projectResultModal(): Locator {
    return this.page.locator("app-global-search-modal-result-block");
  }

  projectResultByName(projectName: string): Locator {
    return this.projectResultModal.getByText(projectName, { exact: true });
  }

  get profileDropDown(): Locator {
    return this.page.locator("button#profile-dropdown");
  }

  get profileManagement(): Locator {
    return this.page.locator("div.action-list > div:nth-child(1)> div");
  }

  get searchedResutl(): Locator {
    return this.page.locator("(//app-global-search-modal-result-block/descendant::div[contains(@class,'title')]/span)[1]");
  }

  get readyMadeUnitCard(): Locator {
    return this.page.locator("//app-dx-project-unit-card/descendant::span[text() ='SAR']");
  }

  get searchTextField(): Locator {
    return this.page.locator("app-smart-search-input input");
  }

  get searchResultsCard(): Locator {
    return this.page.locator("app-smart-search-dropdown-section");
  }

  get searchResultsCardText(): Locator {
    return this.page.locator("app-smart-search-dropdown p");
  }

  get searchIcon(): Locator {
    return this.page.locator(".svg-icon.icon-search-gray");
  }

  get financingShowMore(): Locator {
    return this.page.locator("#financing").getByText("شاهد المزيد", { exact: true });
  }

  get residentialUnitCard(): Locator {
    return this.page
      .locator("//app-marketplace-project-card-template/descendant::span[text() ='SAR']")
      .first();
  }

  financingProjectName(name: string): Locator {
    return this.page.locator('#financing').getByText(name, { exact: true });
  }

  get news(): Locator {
    return this.page.locator(".footer-link[href='/news']");
  }

  get services(): Locator {
    return this.page.locator("//li/button/span[contains(text(),'الخدمات')]/..");
  }

  get allServicesButton(): Locator {
    return this.page.locator("//span[contains(text(),'عرض جميع الخدمات')]/..");
  }

  get eligibilityCheckerLink(): Locator {
    return this.page.locator("a[href*='check-eligibility']");
  }

  get realStateTaxExemptionLink(): Locator {
    return this.page.locator(".dropdown-menu-navbar-default a[href='/services/real-estate-tax-incurred-service']");
  }

  get financialAdvisoryLink(): Locator {
    return this.page.locator(".dropdown-menu-navbar-default a[href='/services/financial-advisory']");
  }

  get termsAndConditionsLink(): Locator {
    return this.page.locator("a[href='/terms']");
  }

  get executiveRegulationLink(): Locator {
    return this.page.locator("a[href='/housing-subsidy-policy']");
  }

  get supportAndHelpLink(): Locator {
    return this.page.locator("a[href='/support-and-help']");
  }

  get supportAndHelpFAQLink(): Locator {
    return this.page.locator("a[href='/support-and-help/faqs']");
  }

  get contactUsLink(): Locator {
    return this.page.locator("a[href='/support-and-help/contact-us']");
  }

  get offPlanProjectsProductLink(): Locator {
    return this.page.locator("a[href='/services/off-plan-projects']");
  }

  get readyUnitsProductLink(): Locator {
    return this.page.locator("a[href='/services/ready-units']");
  }

  get landsProductLink(): Locator {
    return this.page.locator("a[href='/services/lands']");
  }

  get offPlanProductHeaderText(): Locator {
    return this.page.locator("//h1[contains(text(),'وحدات البيع على الخارطة')]");
  }

  get readyUnitProductHeaderText(): Locator {
    return this.page.locator("//h1[contains(text(),'منتج الوحدات الجاهزة')]");
  }

  get landsProductHeaderText(): Locator {
    return this.page.locator("//h1[contains(text(),'أرضك دعمك')]");
  }
}
