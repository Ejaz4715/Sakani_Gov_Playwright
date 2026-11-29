import { Locator, Page } from 'playwright-core';
import { BasePage } from '@pages/BasePage';

export class AdminProjectObjects extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  get loginUsernameInput(): Locator {
    return this.page.locator('input[type="text"]');
  }

  get loginPasswordInput(): Locator {
    return this.page.locator('input[type="password"]');
  }

  get loginButton(): Locator {
    return this.page.getByRole('button', { name: 'تسجيل الدخول' });
  }

  get otpInput(): Locator {
    return this.page.locator("//app-sakani-otp//input[@type='text']");
  }

  get otpConfirmButton(): Locator {
    return this.page.getByRole('button', { name: 'تأكيد' });
  }

  get internalInventoryLink(): Locator {
    return this.page.locator('a').filter({ hasText: 'المخزون الداخلي' });
  }

  get projectsLink(): Locator {
    return this.page.getByRole('link', { name: 'المشاريع' });
  }

  get resaleRequestsLink(): Locator {
    return this.page.getByRole('link', { name: ' طلب إعادة البيع ' });
  }

  get addNewProjectButton(): Locator {
    return this.page.getByRole('button', { name: 'إضافة مشروع جديد' });
  }

  get auctionsLink(): Locator {
    return this.page.locator('a').filter({ hasText: 'المزادات' });
  }

  get auctionProjectsLink(): Locator {
    return this.page.getByRole('link', { name: 'مشاريع المزاد' });
  }

  get newAuctionProjectButton(): Locator {
    return this.page.getByRole('button', { name: 'مشروع مزاد جديد' });
  }

  get financialInstitutesLink(): Locator {
    return this.page.getByRole('link', { name: 'المؤسسات التمويلية' });
  }

  get voucherManagementLink(): Locator {
    return this.page.getByRole('link', { name: 'إدارة عروض سكني' });
  }

  get regionSelectCombobox(): Locator {
    return this.page.getByRole('combobox');
  }

  get genericOption(): Locator {
    return this.page.getByRole('option', { exact: true });
  }

  get projectNameField(): Locator {
    return this.page.locator('form-field-component').filter({ hasText: 'إسم المشروع *' }).getByPlaceholder('إسم المشروع');
  }

  get projectTypeDropdown(): Locator {
    return this.page.locator("//mat-select[@formcontrolname='project_type']");
  }

  projectTypeOption(text: string): Locator {
    return this.page.locator(`//mat-option/child::span[normalize-space() ='${text}']`);
  }

  get regionDropdown(): Locator {
    return this.page.locator("//ng-select[@formcontrolname='region_id']");
  }

  regionOption(text: string): Locator {
    return this.page.locator(`//div[@role='option']/child::span[normalize-space() ='${text}']`);
  }

  get cityDropdown(): Locator {
    return this.page.locator("//input[@id='inputCity']");
  }

  cityOption(text: string): Locator {
    return this.page.locator(`//mat-option/child::span[normalize-space() ='${text}']`);
  }

  get developerInput(): Locator {
    return this.page.locator("//input[@id='inputDeveloper']");
  }

  developerOption(text: string): Locator {
    return this.page.locator(`//mat-option/child::span[normalize-space() ='${text}']`);
  }

  get bookableSwitch(): Locator {
    return this.page.getByRole('switch', { name: 'قابل للحجز؟' });
  }

  get statusDropdown(): Locator {
    return this.page.locator("//mat-select[@formcontrolname='status']");
  }

  projectStatusOption(text: string): Locator {
    return this.page.locator(`//mat-option/child::span[normalize-space() ='${text}']`);
  }

  get wafiExpiryDate(): Locator {
    return this.page.getByRole('textbox', { name: 'تاريخ انتهاء رخصة البيع في وافي' });
  }

  get subsidyTypeDropdown(): Locator {
    return this.page.locator("//mat-select[@formcontrolname='subsidy_type']");
  }

  subsidyTypeOption(text: string): Locator {
    return this.page.locator(`//mat-option/child::span[normalize-space() ='${text}']`);
  }

  get maxSubsidyAmountField(): Locator {
    return this.page.locator("//input[@formcontrolname='max_subsidy_amount']");
  }

  get developerPartnerShipTypeDropdown(): Locator {
    return this.page.locator("//mat-select[@formcontrolname='partnership_type']");
  }

  developerPartnerShipTypeListOptions(text: string): Locator {
    return this.page.locator(`//mat-option[@role='option']/child::span[normalize-space() ='${text}']`);
  }

  get projectAgreementDate(): Locator {
    return this.page.locator("//app-gregorian-datepicker[@formcontrolname='agreement_date']/descendant::input[@placeholder='DD/MM/YYYY']");
  }

  get projectAgreementDateRequiredMessage(): Locator {
    return this.page.locator("//form-field-component[@fieldname='agreement_date']/descendant::label[normalize-space() = 'الحقل مطلوب']");
  }

  get agreementAmount(): Locator {
    return this.page.locator("//input[@formcontrolname='agreement_amount']");
  }

  get agreementEndDate(): Locator {
    return this.page.locator("//app-gregorian-datepicker[@formcontrolname='agreement_end_date']/descendant::input[@placeholder='DD/MM/YYYY']");
  }

  get saleAndListingSubTypeDropdown(): Locator {
    return this.page.locator("//mat-select[@formcontrolname='sale_and_listing_sub_type']");
  }

  get agreementAmountTextboxErrorMessage(): Locator {
    return this.page.locator("//form-field-component[@fieldname='agreement_amount']/descendant::mat-error");
  }

  get agreementEndDateErrorMessage(): Locator {
    return this.page.locator("//form-field-component[@fieldname='agreement_end_date']/descendant::label[contains (@class , 'invalid')]");
  }

  get projectLicenseNumber(): Locator {
    return this.page.getByRole('textbox', { name: 'رقم ترخيص المشروع' });
  }

  get projectLicenseDate(): Locator {
    return this.page.getByRole('textbox', { name: 'تاريخ ترخيص المشروع' });
  }

  get escrowAccountName(): Locator {
    return this.page.getByRole('textbox', { name: 'اسم حساب الضمان' });
  }

  get escrowAccountNumber(): Locator {
    return this.page.getByRole('textbox', { name: 'رقم حساب الضمان' });
  }

  get bankDropdown(): Locator {
    return this.page.locator("//app-nsar-dropdown[@formcontrolname='bank_name']/descendant::ng-select");
  }

  bankOption(text: string): Locator {
    return this.page.locator(`//div[@role = 'option']/descendant::span[normalize-space() ='${text}']`);
  }

  get deductionPercentageField(): Locator {
    return this.page.locator("//input[@formcontrolname='deduct_percentage']");
  }

  get deedIssueCityArabic(): Locator {
    return this.page.getByRole('textbox', { name: 'المدينة المصدر منها الصك (بالعربية)' });
  }

  get deedIssueCityEnglish(): Locator {
    return this.page.getByRole('textbox', { name: 'المدينة المصدر منها الصك (بالإنجليزية)' });
  }

  get deedDate(): Locator {
    return this.page.getByRole('textbox', { name: 'DD/MM/YYYY' });
  }

  get saveButton(): Locator {
    return this.page.getByRole('button', { name: 'حفظ' });
  }

  get successToast(): Locator {
    return this.page.locator('//app-toasts');
  }

  successToastText(text: string): Locator {
    return this.successToast.getByText(text);
  }

  get saveSuccessMessage(): Locator {
    return this.page.getByText('تم الحفظ بنجاح!');
  }

  get financialInstituteArabicNameInput(): Locator {
    return this.page.locator("//input[@formcontrolname='name']");
  }

  get financialInstituteEnglishNameInput(): Locator {
    return this.page.locator("//input[@formcontrolname='name_en']");
  }

  get financialInstituteRealNameInput(): Locator {
    return this.page.locator("//input[@formcontrolname='realname']");
  }

  get financialInstituteSavedToast(): Locator {
    return this.page.locator('//simple-snack-bar/child::div');
  }

  financialInstituteNameCell(text: string): Locator {
    return this.page.locator(`//datatable-body-cell[2]/descendant::span[normalize-space() = '${text}']`);
  }

  get financialInstitutesNextPageButton(): Locator {
    return this.page.getByRole('button', { name: 'التالى' });
  }

  get azmToggle(): Locator {
    return this.page.locator("//label[contains (text(), 'AZM')]/preceding-sibling::button");
  }

  get financingEntitiesHeading(): Locator {
    return this.page.getByText(/قائمة الجهات التمويلية/i);
  }

  financialEntitiesBankNameCell(text: string): Locator {
    return this.page.locator(`//datatable-body-cell[3]/descendant::span[normalize-space() = '${text}']`);
  }

  get selectAllRowsCheckbox(): Locator {
    return this.page.getByRole('checkbox', { name: 'Select all rows' });
  }

  get banksCheckboxesValue(): Locator {
    return this.page.locator('//datatable-body-row');
  }

  get unitsTab(): Locator {
    return this.page.getByRole('tab', { name: 'الوحدات', exact: true });
  }

  get importNewUnitButton(): Locator {
    return this.page.getByRole('button', { name: 'استيراد وحدة جديدة' });
  }

  get residentialUnitType(): Locator {
    return this.page.getByRole('combobox', { name: 'نوع الوحدة السكنية' });
  }

  get apartmentOption(): Locator {
    return this.page.getByRole('option', { name: 'شقة' });
  }

  get unitsFileInput(): Locator {
    return this.page.locator("//input[@type='file']");
  }

  get importSaveButton(): Locator {
    return this.page.getByRole('button', { name: ' حفظ' });
  }

  get importInProgressMessage(): Locator {
    return this.page.locator("//div[text() = 'الرمز المرجعي للعملية']");
  }

  get importCompleteMessage(): Locator {
    return this.page.getByText('تم الاستيراد بواسطة');
  }

  get approveButton(): Locator {
    return this.page.getByRole('button', { name: 'اعتماد' });
  }

  get confirmButton(): Locator {
    return this.page.getByRole('button', { name: 'موافق' });
  }

  get backButton(): Locator {
    return this.page.getByRole('button', { name: 'رجوع' });
  }

  get visualContentTab(): Locator {
    return this.page.locator('span').filter({ hasText: /المحتوى المرئي/i });
  }

  get bannerImageInput(): Locator {
    return this.page.locator("//h1[contains (text(), 'الصورة الإعلانية')]/parent::div/following-sibling::div/child::input[@type='file']");
  }

  get masterPlanImageInput(): Locator {
    return this.page.locator("//h1[contains (text(), 'ملف المخطط الرئيسي ')]/parent::div/following-sibling::div/child::input[@type='file']");
  }

  get aerialImageInput(): Locator {
    return this.page.locator("//h1[contains (text(), 'صورة العر')]/parent::div/following-sibling::div/child::input[@type='file']");
  }

  get uploadButton(): Locator {
    return this.page.locator("//mat-icon[contains (text(), 'file_upload')]");
  }

  get displayMethodDropdown(): Locator {
    return this.page.locator('div').filter({ hasText: /^Display method$/ });
  }

  displayMethodOption(text: string): Locator {
    return this.page.locator(`//div[@role='option']/child::span[normalize-space()='${text}']`);
  }

  get detailsTitleArabic(): Locator {
    return this.page.getByRole('textbox', { name: 'عنوان صفحة التفاصيل (باللغة العربية)' });
  }

  get detailsTitleEnglish(): Locator {
    return this.page.getByRole('textbox', { name: 'عنوان صفحة التفاصيل (باللغة الإنجليزية)' });
  }

  get firstUnitReadyDate(): Locator {
    return this.page.getByRole('textbox', { name: 'تاريخ جهوزية أول وحدة' });
  }

  get nameArabic(): Locator {
    return this.page.getByRole('textbox', { name: 'الاسم (باللغة العربية)' });
  }

  get nameEnglish(): Locator {
    return this.page.getByRole('textbox', { name: 'الاسم (باللغة الإنجليزية)' });
  }

  get summaryArabic(): Locator {
    return this.page.getByRole('textbox', { name: 'الملخص AR' });
  }

  get summaryEnglish(): Locator {
    return this.page.getByRole('textbox', { name: 'ملخص EN' });
  }

  get descriptionArabic(): Locator {
    return this.page.getByRole('textbox', { name: 'الوصف (باللغة العربية)' });
  }

  get descriptionEnglish(): Locator {
    return this.page.getByRole('textbox', { name: 'الوصف (باللغة الإنجليزية)' });
  }

  get startingPrice(): Locator {
    return this.page.getByRole('textbox', { name: 'السعر يبدأ من' });
  }

  get latitude(): Locator {
    return this.page.getByRole('spinbutton', { name: 'خط العرض' });
  }

  get longitude(): Locator {
    return this.page.getByRole('spinbutton', { name: 'خط الطول' });
  }

  get uploadStatus(): Locator {
    return this.page.locator("//button[contains (@class, 'uploadStatus')]");
  }

  get guarenteeAfterServices(): Locator {
    return this.page.locator("//input[@formcontrolname='guarantees_after_service']");
  }

  get mediaSaveButton(): Locator {
    return this.page.locator('#save_btn');
  }

  get projectDetailsTab(): Locator {
    return this.page.getByRole('tab', { name: 'تفاصيل المشروع' });
  }

  get projectDetailsText(): Locator {
    return this.page.getByText('تفاصيل المشروع');
  }

  get requestMediaApprovalButton(): Locator {
    return this.page.getByRole('button', { name: 'تقديم طلب موافقة على نشر المحتوى المرفوع' });
  }

  get acceptUploadedMediaButton(): Locator {
    return this.page.getByRole('button', { name: 'قبول المحتوى المرئي المرفوع' });
  }

  get keepProjectUnpublishedButton(): Locator {
    return this.page.getByRole('button', { name: 'إبقاء المشروع غير منشور' });
  }

  get unitModelsSection(): Locator {
    return this.page.getByText('نماذج الوحدات');
  }

  get unitModelCell(): Locator {
    return this.page.getByRole('cell', { name: 'model_1' });
  }

  get mediaDraftSection(): Locator {
    return this.page.getByText('المحتوى المرئي ( مسودة )');
  }

  get publishUnitButton(): Locator {
    return this.page.getByRole('button', { name: 'وحدة النشر' });
  }

  get unitModelLink(): Locator {
    return this.page.locator('a').filter({ hasText: /^model_\d+/ });
  }

  get projectStatusAvailableOption(): Locator {
    return this.page.getByRole('option', { name: 'متاح' });
  }

  get mediaApprovalText(): Locator {
    return this.page.getByRole('tab', { name: 'تمت الموافقة' });
  }

  get completionPercentageSwitch(): Locator {
    return this.page.getByRole('switch', { name: 'إظهار نسبة الإنجاز' });
  }

  get completionPercentageValue(): Locator {
    return this.page.locator("//mat-slide-toggle[@formcontrolname='completion_percentage_visible']/descendant::button");
  }

  get partnerLink(): Locator {
    return this.page.locator('a').filter({ hasText: 'شريك' });
  }

  get neighbourGreetingLink(): Locator {
    return this.page.locator('a').filter({ hasText: 'تحية الجار' });
  }

  get realEstateDevelopersLink(): Locator {
    return this.page.getByRole('link', { name: 'شركات التطوير العقارية' });
  }

  get devloperNameInputField(): Locator {
    return this.page.locator("//input[@placeholder='اسم المطور']");
  }

  get devloperNameResult(): Locator {
    return this.page.locator('//datatable-body-cell[2]');
  }

  developerNameResultByValue(value: string | number): Locator {
    return this.devloperNameResult.getByText(String(value), { exact: true });
  }

  get developerInformationPage(): Locator {
    return this.page.locator('//app-page-header/descendant::p');
  }

  get developarContactInofSwitch(): Locator {
    return this.page.getByRole('switch', { name: 'إظهار معلومات الاتصال' });
  }

  get developarContactInofValue(): Locator {
    return this.page.locator("//mat-slide-toggle[@formcontrolname='show_contact_information']/descendant::button");
  }

  get developerPhoneNumberInputfiled(): Locator {
    return this.page.locator('//app-phone-input/descendant::input');
  }

  get bookingAvailableToggle(): Locator {
    return this.page.locator("//label[contains (text(), 'قابل للحجز')]/preceding-sibling::button");
  }

  get refundToggle(): Locator {
    return this.page.locator("//label[contains (text(), 'قابل للاسترداد')]/preceding-sibling::button");
  }

  regionOptionByName(region: string): Locator {
    return this.page.getByText(region);
  }

  get projectPublishedToggle(): Locator {
    return this.page.locator("//label[contains (text(), 'هل تم نشر المشروع')]/preceding-sibling::button");
  }

  get rightTabArrow(): Locator {
    return this.page.locator("//mat-icon[contains (text(), 'chevron_right')]");
  }

  get settingsSectionHeading(): Locator {
    return this.page.locator("//span[contains(text(), 'إعدادات المشاريع')]");
  }

  get maxBookingsPerNonBeneInput(): Locator {
    return this.page.locator("//input[@formcontrolname='maximum_booking_per_non_beneficiary']");
  }

  get activateMultipleBookingToggleMob(): Locator {
    return this.page.locator("//mat-slide-toggle[@formcontrolname='active_multiple_bookings_for_web_mobile']/descendant::button");
  }

  get activateMultipleBookingTogglePartner(): Locator {
    return this.page.locator("//mat-slide-toggle[@formcontrolname='active_multiple_bookings_for_partner']/descendant::button");
  }

  get accpetButton(): Locator {
    return this.page.getByRole('button', { name: 'قبول' });
  }

  get enableShowRealEstateAdvisorToggle(): Locator {
    return this.page.locator("//mat-slide-toggle[@formcontrolname='enable_show_real_estate_advisor']/descendant::button");
  }
}
