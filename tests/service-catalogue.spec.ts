import { test } from '@fixtures/pages.fixture';
import { logStep } from '@helpers/LogSteps';
import { Products } from '@base-class/web-app';
import { ServiceCataloguePage } from '@pages/ServiceCataloguePage';

const annotation = { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any };
const noResultsKeyword = 'خدمة غير موجودة 87431';

test.describe('Service catalogue', () => {
  test('TC-01 Verify that the Services page loads with the "All" tab active and displays all categorized service sections', annotation, async ({ serviceCataloguePage }) => {
    await logStep('Step 01: Open the Services page');
    await serviceCataloguePage.open();

    await logStep('Step 02: Confirm the All tab is active and categorized service sections are displayed');
    await serviceCataloguePage.expectDefaultServicesView();
  });

  test('TC-02 Verify that searching with a valid keyword on the Services page displays matching service cards under the "Search results" heading', annotation, async ({ serviceCataloguePage }) => {
    await logStep('Step 01: Open the Services page');
    await serviceCataloguePage.open();

    await logStep('Step 02: Search for a matching service');
    const keyword = await serviceCataloguePage.searchForFirstService();

    await logStep('Step 03: Confirm matching cards are displayed under Search results');
    await serviceCataloguePage.expectMatchingSearchResults(keyword);
  });

  test('TC-03 Verify that searching with a non-matching keyword displays the "No results" empty state with a "Reset" button', annotation, async ({ serviceCataloguePage }) => {
    await logStep('Step 01: Open the Services page');
    await serviceCataloguePage.open();

    await logStep('Step 02: Search for a service that does not exist');
    await serviceCataloguePage.search(noResultsKeyword);

    await logStep('Step 03: Confirm the empty state and Reset button');
    await serviceCataloguePage.expectNoResultsAndResetOption();
  });

  test('TC-04 Verify that each service card on the Services page displays the icon, service title, description, and action CTA buttons ("View Details" and "Start service")', annotation, async ({ serviceCataloguePage }) => {
    await logStep('Step 01: Open the Services page');
    await serviceCataloguePage.open();

    await logStep('Step 02: Confirm each service card displays its content and actions');
    await serviceCataloguePage.expectServiceCardsHaveContentAndActions();
  });

  test('TC-05 Verify that clicking the primary CTA ("Start service") initiates the corresponding service flow', annotation, async ({ authenticatedSessionPage }) => {
    const serviceCataloguePage = new ServiceCataloguePage(authenticatedSessionPage);

    await logStep('Step 01: Open the Services page as an authenticated user');
    await serviceCataloguePage.open();

    await logStep('Step 02: Start Eligibility Checker and confirm its service flow opens');
    await serviceCataloguePage.startEligibilityServiceAndExpectFlow();
  });

  test('TC-06 Verify that clicking the "Reset" button on the "No results" screen clears the search query and restores the default Services page', annotation, async ({ serviceCataloguePage }) => {
    await logStep('Step 01: Open the Services page');
    await serviceCataloguePage.open();

    await logStep('Step 02: Search for a service that does not exist');
    await serviceCataloguePage.search(noResultsKeyword);
    await serviceCataloguePage.expectNoResultsAndResetOption();

    await logStep('Step 03: Reset the search and confirm the default Services page is restored');
    await serviceCataloguePage.resetSearchAndExpectDefaultView();
  });
});
