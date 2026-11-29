import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class AdminLoyaltyObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get loyaltyProgramLink(): Locator {
    return this.page.locator('a').filter({ hasText: 'برنامج شراي' });
  }

  get managePartnersLink(): Locator {
    return this.page.getByRole('link', { name: 'إدارة الشركاء' });
  }

  get addPartnerLink(): Locator {
    return this.page.getByRole('link', { name: 'إضافة شريك جديد' });
  }

  get companyNameInput(): Locator {
    return this.page.locator('//input[@formcontrolname="company_name"]');
  }

  get activityInput(): Locator {
    return this.page.locator("//input[@formcontrolname='activity']");
  }

  get isActiveDropdown(): Locator {
    return this.page.locator("//app-nsar-dropdown[@formcontrolname='is_active']");
  }

  get dropdownOption(): Locator {
    return this.page.locator('//ng-dropdown-panel/descendant::span');
  }

  get contactPersonInput(): Locator {
    return this.page.locator("//input[@formcontrolname='contact_person']");
  }

  get contactEmailInput(): Locator {
    return this.page.locator("//input[@formcontrolname='contact_email']");
  }

  get contactPhoneInput(): Locator {
    return this.page.locator("//app-phone-input[@formcontrolname='contact_phone']/descendant::input");
  }

  get contactWhatsappInput(): Locator {
    return this.page.locator("//app-phone-input[@formcontrolname='contact_whatsapp']/descendant::input");
  }

  get ibanInput(): Locator {
    return this.page.locator("//input[@formcontrolname='iban_number']");
  }

  get bankAccountNameInput(): Locator {
    return this.page.locator("//input[@formcontrolname='bank_account_name']");
  }

  get fileInput(): Locator {
    return this.page.locator("//input[@type='file']");
  }

  get saveButton(): Locator {
    return this.page.getByRole('button', { name: 'حفظ' });
  }

  get partnerAddedSuccessMessage(): Locator {
    return this.page.getByText('تمت إضافة الشريك الجديد بنجاح');
  }

  get manageDealsLink(): Locator {
    return this.page.getByRole('link', { name: 'إدارة الصفقات' });
  }

  get addNewOfferLink(): Locator {
    return this.page.getByRole('link', { name: 'إضافة عرض جديد' });
  }

  get companyNameDropdown(): Locator {
    return this.page.locator("//app-nsar-dropdown[@formcontrolname='promoter_id']");
  }

  get campaignStartDateInput(): Locator {
    return this.page.locator("//app-gregorian-datepicker[@formcontrolname='campaign_start_date']/descendant::input[@placeholder='DD/MM/YYYY']");
  }

  get campaignEndDateInput(): Locator {
    return this.page.locator("//app-gregorian-datepicker[@formcontrolname='offer_expired_at']/descendant::input[@placeholder='DD/MM/YYYY']");
  }

  get priceInput(): Locator {
    return this.page.locator("//input[@formcontrolname='price']");
  }

  get discountInput(): Locator {
    return this.page.locator("//input[@formcontrolname='discount']");
  }

  get acceptableQuantityInput(): Locator {
    return this.page.locator("//input[@formcontrolname='acceptable_quantity_per_user']");
  }

  get sakaniCommissionTypeDropdown(): Locator {
    return this.page.locator("//app-nsar-dropdown[@formcontrolname='sakani_commission_type']");
  }

  get sakaniCommissionValueInput(): Locator {
    return this.page.locator("//input[@formcontrolname='sakani_commission_value']");
  }

  get titleInput(): Locator {
    return this.page.locator("//textarea[@formcontrolname='title']");
  }

  get descriptionInput(): Locator {
    return this.page.locator("//textarea[@formcontrolname='description']");
  }

  get detailsInput(): Locator {
    return this.page.locator("//textarea[@formcontrolname='details']");
  }

  get termsAndConditions(): Locator {
    return this.page.locator("//textarea[@formcontrolname='content']");
  }

  get dealIdentifiersTab(): Locator {
    return this.page.getByRole('tab', { name: 'الرموز التعريفية للصفقة' });
  }

  get importOfferCodesButton(): Locator {
    return this.page.getByRole('button', { name: 'استيراد رموز العروض' });
  }

  get toastMessageContainer(): Locator {
    return this.page.locator('//mat-snack-bar-container');
  }

  get processedStatusCell(): Locator {
    return this.page.getByRole('cell', { name: 'تم إكمال الإجراء' });
  }

  get approveButton(): Locator {
    return this.page.getByRole('button', { name: 'اعتماد' });
  }

  get confirmButton(): Locator {
    return this.page.getByRole('button', { name: 'موافق' });
  }

  get importApprovalRequestText(): Locator {
    return this.page.getByText('إرسال طلب اعتماد الاستيراد');
  }

  get searchInput(): Locator {
    return this.page.getByRole('textbox', { name: 'بحث' });
  }

  get searchButton(): Locator {
    return this.page.getByRole('button', { name: 'بحث' });
  }

  get searchResultContainer(): Locator {
    return this.page.locator('div');
  }

  get editButton(): Locator {
    return this.page.getByRole('button', { name: 'تعديل' });
  }

  get dealStatusDropdown(): Locator {
    return this.page.locator("//app-nsar-dropdown[@formcontrolname='status']");
  }

  get statusDropdownCombobox(): Locator {
    return this.page.getByRole('combobox');
  }

  get activeStatusOption(): Locator {
    return this.page.getByRole('option', { name: 'نشط', exact: true });
  }

  get yesButton(): Locator {
    return this.page.locator("//button[normalize-space()='نعم']");
  }

  get dealStatusCell(): Locator {
    return this.page.locator('//datatable-body-cell[8]/descendant::span');
  }
}
