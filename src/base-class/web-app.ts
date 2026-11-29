import { type Page } from '@playwright/test';
import { LoginPage } from '@pages/LoginPage';
import { CommonMethods } from '@pages/utils/CommonMethods';
import { MarketplaceLandingPage } from '@pages/MarketplaceLandingPage';
import { RegistrationPage } from '@pages/RegistrationPage';
import { VerifyingEligibilityForDevelopmentalHousingPage } from '@pages/VerifyingEligibilityForDevelopmentalHousingPage';
import { EligibilityWaiverPage } from '@pages/EligibilityWaiverPage';
import { AppealRequestPage } from '@pages/AppealRequestPage';
import { AdminProjectPage } from '@pages/AdminProjectPage';
import { EligibilityCheckPage } from '@pages/EligibilityCheckPage';

export class WebApp {
  page: Page;
  loginPage: InstanceType<typeof LoginPage>;
  commonMethods: InstanceType<typeof CommonMethods>;
  registrationPage: InstanceType<typeof RegistrationPage>;
  marketplaceLandingPage: InstanceType<typeof MarketplaceLandingPage>;
  verifyingEligibilityForDevelopmentalHousingPage: InstanceType<typeof VerifyingEligibilityForDevelopmentalHousingPage>;
  eligibilityWaiverPage: InstanceType<typeof EligibilityWaiverPage>;
  appealRequestPage: InstanceType<typeof AppealRequestPage>;
  adminProjectPage: InstanceType<typeof AdminProjectPage>;
  eligibilityCheckPage: InstanceType<typeof EligibilityCheckPage>;

  constructor(page: Page) {
    this.page = page;
    this.loginPage = new LoginPage(page);
    this.marketplaceLandingPage = new MarketplaceLandingPage(page);
    this.verifyingEligibilityForDevelopmentalHousingPage = new VerifyingEligibilityForDevelopmentalHousingPage(page);
    this.commonMethods = new CommonMethods(page);
    this.registrationPage = new RegistrationPage(page);
    this.eligibilityWaiverPage = new EligibilityWaiverPage(page);
    this.appealRequestPage = new AppealRequestPage(page);
    this.adminProjectPage = new AdminProjectPage(page);
    this.eligibilityCheckPage = new EligibilityCheckPage(page);
  }
}

export enum Products {
  Marketplace = 'Marketplace',
  DigitarBroker = 'Digitar-Broker',
  DigitarDeveloper = 'Digitar-Developer',
  SharedProducts = 'Shared-Products',
  GovSupport = 'Government-Support',
  Loyalty = 'Loyalty',
  SelfConstruction = 'Self-Construction',
  MarketService = 'Market-Service',
  RealEstateData = 'Real-Estate-Data',
  Sayal = 'Sayal',
  GovPlatform = 'Sakani Government',
}
