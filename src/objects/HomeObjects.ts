import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class HomeObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get heroHeading(): Locator {
    return this.page.getByRole('heading', {
      name: /Owning your future house starts from here|امتلاك منزلك المستقبلي يبدأ من هنا/i,
    });
  }

  get mainContent(): Locator {
    return this.page.getByRole('main');
  }

  get guestLoginButton(): Locator {
    return this.page.getByRole('banner').getByRole('button', { name: /^(Login|تسجيل الدخول)$/ });
  }

  get guestServicesMenuButton(): Locator {
    return this.page.getByRole('navigation').getByRole('button', { name: /^(Services|الخدمات)$/ });
  }

  get guestHelpMenuButton(): Locator {
    return this.page.getByRole('navigation').getByRole('button', { name: /^(Help|المساعدة)$/ });
  }

  get heroDescription(): Locator {
    return this.mainContent.getByText(
      /Explore offered lands and available services|استكشف الأراضي المعروضة والخدمات المتاحة/i,
    );
  }

  get heroImage(): Locator {
    return this.mainContent.locator('img').first();
  }

  get heroExploreButton(): Locator {
    return this.mainContent.getByRole('button', { name: /Explore|استكشف/i });
  }

  get heroCarouselDots(): Locator {
    return this.mainContent.getByRole('button', { name: /slide|carousel/i });
  }

  get eligibilityServiceHeading(): Locator {
    return this.page.getByRole('heading', {
      name: /Eligibility Checker|Eligibility Check|فاحص الأهلية|فحص الأهلية/i,
    }).first();
  }

  get userStatistic(): Locator {
    return this.page.getByText(/1\.5 million|1\.5M|1\.5 مليون/i).first();
  }

  get unitStatistic(): Locator {
    return this.page.getByText(/\+?2000|2000\+/i).first();
  }

  get householdStatistic(): Locator {
    return this.page.getByText(/10 thousand|10K|10 آلاف/i).first();
  }

  get platformOverviewHeading(): Locator {
    return this.page.getByRole('heading', {
      name: /Find your perfect property anytime, anywhere|اعثر على عقارك المثالي في أي وقت ومن أي مكان/i,
    });
  }

  get servicesHeading(): Locator {
    return this.page.getByRole('heading', { name: /Sakani Services|خدمات سكني/i });
  }

  get serviceCards(): Locator {
    return this.mainContent.getByRole('article');
  }

  serviceCard(serviceName: RegExp): Locator {
    return this.serviceCards.filter({ hasText: serviceName }).first();
  }

  get viewAllServicesButton(): Locator {
    return this.mainContent.getByRole('button', { name: /View all|عرض الكل/i });
  }

  get footer(): Locator {
    return this.page.getByRole('contentinfo');
  }

  footerLink(destination: 'terms' | 'regulations' | 'contact'): Locator {
    const names = {
      terms: /Privacy Policy and Terms and Conditions|سياسة الخصوصية والشروط والأحكام/i,
      regulations: /Executive Regulations for Housing Support|اللائحة التنفيذية للدعم السكني/i,
      contact: /Contact Us|تواصل معنا/i,
    };
    return this.footer.getByRole('link', { name: names[destination] }).first();
  }

  get citySearchInput(): Locator {
    return this.page.locator('input[placeholder*="مدينة"], input[placeholder*="city" i]');
  }

  get searchSubmit(): Locator {
    return this.page.getByRole('button', { name: /^(بحث|Search)$/ }).last();
  }

  get aiSearchButton(): Locator {
    return this.page.getByRole('button', { name: /AI Search|ابحث مع AI/i });
  }

  get tabOffplan(): Locator {
    return this.heroTab(/Offplan|البيع على الخارطة/);
  }

  get tabReadyUnits(): Locator {
    return this.heroTab(/Readymade units|وحدات جاهزة/);
  }

  get tabRentalUnits(): Locator {
    return this.heroTab(/Units for rent|وحدات للإيجار/);
  }

  get unitTypeFilter(): Locator {
    return this.page.getByRole('button', { name: /نوع الوحدة|Unit type/i });
  }

  get priceRangeFilter(): Locator {
    return this.page.getByRole('button', { name: /نطاق السعر|Price range/i });
  }

  get roomsFilter(): Locator {
    return this.page.getByRole('button', { name: /الغرف|Rooms/i });
  }

  heroTab(label: RegExp): Locator {
    return this.page.locator('.property-tab').filter({ hasText: label }).first();
  }

  persona(name: 'Broker' | 'Developer' | 'Self-Build' | 'Buyer' | 'Tenant'): Locator {
    return this.page.getByRole('button', { name: new RegExp(`^\\s*${name}\\s*$`, 'i') }).first();
  }
}
