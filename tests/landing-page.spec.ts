import { test } from '@fixtures/pages.fixture';
import { logStep } from '@helpers/LogSteps';
import { Products } from '@base-class/web-app';
import { HomePage } from '@pages/HomePage';

const eligibilityServiceName = /Eligibility Checker|فاحص الأهلية/i;
const critical = { annotation: [{ product: Products.GovPlatform, type: 'critical' }] as any };

test.describe('Sakani Government - Landing page', () => {
  test('TC-01 Verify Services View all opens the all services page', critical, async ({ homePage }) => {
    await logStep('Step 01: Open the landing page');
    await homePage.open();

    await logStep('Step 02: Open the full service catalogue');
    await homePage.openServicesCatalogue();
  });

  test('TC-02 Verify Services Section shows service cards with View Details and Start service buttons', critical, async ({ homePage }) => {
    await logStep('Step 01: Open the landing page');
    await homePage.open();

    await logStep('Step 02: Confirm all six service cards and their actions');
    await homePage.expectServiceCardsAndActions(1);
  });

  test('TC-03 Verify service card View Details opens the service details page', critical, async ({ homePage }) => {
    await logStep('Step 01: Open the landing page');
    await homePage.open();

    await logStep('Step 02: Open Eligibility Checker details');
    await homePage.openServiceDetails(eligibilityServiceName);
  });

  test('TC-04 Verify service card Start service redirects a guest user to login', critical, async ({ homePage }) => {
    await logStep('Step 01: Open the landing page as a guest');
    await homePage.open();

    await logStep('Step 02: Start Eligibility Checker and confirm the login redirect');
    await homePage.startServiceAsGuest(eligibilityServiceName);
  });

  test('TC-05 Verify service card Start service opens the service page for a logged-in user', critical, async ({ authenticatedSessionPage }) => {
    const homePage = new HomePage(authenticatedSessionPage);

    await logStep('Step 01: Confirm the authenticated landing page is loaded');
    await homePage.expectLoaded();

    await logStep('Step 02: Start Eligibility Checker without returning to login');
    await homePage.startServiceAsAuthenticatedUser(eligibilityServiceName);
  });

  test('TC-06 Verify Hero Section shows image, title, description, Explore button and carousel dots', critical, async ({ homePage }) => {
    await logStep('Step 01: Open the landing page');
    await homePage.open();

    await logStep('Step 02: Confirm the hero and platform overview content');
    await homePage.expectHeroContentAndCarousel();
  });

  test('TC-07 Verify Hero Explore button redirects to the related page', critical, async ({ homePage }) => {
    await logStep('Step 01: Open the landing page');
    await homePage.open();

    await logStep('Step 02: Use Explore to open the service catalogue');
    await homePage.exploreServicesCatalogue();
  });

  test('TC-08 Verify header shows Login button and all menu items for a guest user', critical, async ({ homePage }) => {
    await logStep('Step 01: Open the landing page as a guest');
    await homePage.open();

    await logStep('Step 02: Confirm the guest navigation items');
    await homePage.expectGuestNavigation();
  });

  test('TC-09 Verify footer sections are displayed and links open the correct pages', critical, async ({ homePage }) => {
    await logStep('Step 01: Open the landing page');
    await homePage.open();

    await logStep('Step 02: Confirm footer sections and open each destination');
    await homePage.expectFooterSections();
    await homePage.openFooterDestination('terms');
    await homePage.open();
    await homePage.openFooterDestination('regulations');
    await homePage.open();
    await homePage.openFooterDestination('contact');
  });

  test('TC-10 The landing page displays key platform statistics', critical, async ({ homePage }) => {
    await logStep('Step 01: Open the landing page');
    await homePage.open();

    await logStep('Step 02: Confirm the platform metrics are visible');
    await homePage.expectPlatformStatistics();
  });
});
