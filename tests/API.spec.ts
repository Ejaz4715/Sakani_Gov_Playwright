import { registerNewUserViaApi } from '@pages/api helper/RegistrationApiHelper';
import { checkEligibilityViaApi } from '@pages/api helper/EligibilityApiHelper';
import { test, expect } from '@playwright/test';
import { Products } from '@base-class/web-app';
import { logStep } from '@helpers/LogSteps';

const testAnnotation = { annotation: [{ product: Products.GovPlatform, type: 'critical' }] };

test.describe('Register API Request', () => {
    test(
        'TC-01 Registered user checks the housing support eligibility',
        testAnnotation,
        async () => {
            await logStep('Step 01: Register a new random user via API and accept terms');
            const newUser = await registerNewUserViaApi();
            expect(newUser.authenticated).toBe(true);
            expect(newUser.termsAccepted).toBe(true);
            console.log('new user is ' + newUser.nationalId);

            await logStep('Step 02: Submit eligibility check via API (all No + rental house)');
            const eligibility = await checkEligibilityViaApi({ user: newUser });
            expect(eligibility.status).toBe('status_completed');
            console.log(
                `eligibility status for ${newUser.nationalId}: ${eligibility.eligibleStatus} (isEligible=${eligibility.isEligible})`
            );
        }
    );


});