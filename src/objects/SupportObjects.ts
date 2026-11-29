import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class SupportObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get faqHeading(): Locator {
    return this.page.getByRole('heading', {
      name: /Frequently Asked Questions|الأسئلة الشائعة/i,
    });
  }

  get faqSearchInput(): Locator {
    return this.page.getByPlaceholder(/^\s*(Search|بحث)\s*$/i).first();
  }

  get faqSearchButton(): Locator {
    return this.page
      .getByRole('button', { name: /^\s*(Search|بحث)\s*$/i })
      .and(this.page.locator('button'))
      .first();
  }

  get faqQuestions(): Locator {
    return this.page.locator('.faqs-accordion .accordion-button');
  }

  get faqPagination(): Locator {
    return this.page.locator('ul.pagination a.page-link');
  }

  get contactHeading(): Locator {
    return this.page.getByRole('heading', { name: /Contact Us|اتصل بنا/i });
  }

  get notFoundImage(): Locator {
    return this.page.getByRole('img', { name: '404' });
  }

  get notFoundHeading(): Locator {
    return this.page.getByRole('heading', { name: /الصفحة غير موجودة|Page Not Found/i });
  }

  get notFoundHomeButton(): Locator {
    return this.page.getByRole('button', { name: /الصفحة الرئيسية|Home Page/i });
  }

  get homePageHeading(): Locator {
    return this.page.getByRole('heading', {
      name: /امتلاك منزلك المستقبلي يبدأ من هنا|Owning your future house starts from here/i,
    });
  }

  get termsHeading(): Locator {
    return this.page.getByRole('heading', {
      name: /سياسة الخصوصية والشروط والأحكام|Privacy Policy and Terms and Conditions/i,
    }).first();
  }

  get introductionHeading(): Locator {
    return this.page.getByRole('heading', { name: /تمهيد|Introduction/i });
  }

  get cookiesLink(): Locator {
    return this.page.getByRole('link', { name: /ملفات تعريف الارتباط|Cookies/i }).first();
  }

  get cookiesHeading(): Locator {
    return this.page.getByRole('heading', { name: /ملفات تعريف الارتباط|Cookies/i }).first();
  }

  get contactChannelHeadings(): Locator {
    return this.page.locator('main article h2');
  }

  get unifiedNumberLink(): Locator {
    return this.page.getByRole('link', { name: '199090', exact: true });
  }

  get contactEmailLink(): Locator {
    return this.page.getByRole('link', { name: 'infocs@momrah.gov.sa' });
  }

  get whatsappLink(): Locator {
    return this.page.getByRole('link', { name: '554199090' });
  }

  get footerContactLink(): Locator {
    return this.page.getByRole('link', { name: /تواصل معنا|Contact Us/i }).first();
  }

  get requestTypeInput(): Locator {
    return this.page.locator('#react-select-2-input');
  }

  get requestTypeControl(): Locator {
    return this.page
      .locator('div[class*="-control"]')
      .filter({ has: this.requestTypeInput })
      .first();
  }

  get nationalIdInput(): Locator {
    return this.page.locator('input[name="beneficiary_nin"]');
  }

  get beneficiaryNameInput(): Locator {
    return this.page.locator('input[name="beneficiary_name"]');
  }

  get regionInput(): Locator {
    return this.page.locator('#react-select-3-input');
  }

  get cityInput(): Locator {
    return this.page.locator('#react-select-4-input');
  }

  get messageInput(): Locator {
    return this.page.locator('textarea[name="message"]');
  }

  get sendButton(): Locator {
    return this.page.getByRole('button', { name: /^\s*(Send|إرسال)\s*$/i });
  }

  get helpfulYes(): Locator {
    return this.page.getByRole('button', { name: /^\s*(Yes|نعم)\s*$/i }).first();
  }

  get helpfulNo(): Locator {
    return this.page.getByRole('button', { name: /^\s*(No|لا)\s*$/i }).first();
  }

  get reactSelectOption(): Locator {
    return this.page.locator('[class*="option"]').first();
  }
}
