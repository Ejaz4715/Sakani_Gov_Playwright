import crypto from 'crypto';
import { APIRequestContext, request as playwrightRequest } from '@playwright/test';
import { DataHelper } from '@helpers/DataHelper';
import {
  REGISTRATION_API_ENDPOINTS,
  type RegisteredUserResult,
} from './RegistrationApiHelper';

const DEFAULT_PREPROD_BASE_URL = 'https://pre-sakani-fe.housingapps.sa';
const DEFAULT_CQRS_TIMEOUT_MS = 90_000;
const TRANSIENT_HTTP_STATUSES = new Set([502, 503, 504]);
const MAX_TRANSIENT_ATTEMPTS = 3;

export const ELIGIBILITY_API_ENDPOINTS = {
  createApplication: '/eligibilityEngineServiceApi/v3/beneficiary_applications',
  cqrsPoll: REGISTRATION_API_ENDPOINTS.cqrsPoll,
  checkExistingProfile:
    '/mainIntermediaryApi/v3/beneficiary/beneficiary_application/check_existing_eligibility_profile',
  validateHusbandInfo:
    '/mainIntermediaryApi/v3/beneficiary/beneficiary_application/valid_husband_info',
  updateAssetsDetails: '/mainIntermediaryApi/v3/beneficiary/beneficiary_assets_details',
  updateApplication: '/mainIntermediaryApi/v3/beneficiary/beneficiary_application',
  savePreferences: '/miscProductsApi/api/v1/preferences',
  runCheckEligibility:
    '/eligibilityEngineServiceApi/v3/beneficiary_applications/run_check_eligibility',
  beneficiaryProfile: REGISTRATION_API_ENDPOINTS.beneficiaryProfile,
} as const;

export type EligibilityApiOptions = {
  /** Authenticated APIRequestContext (optional if `storageState` or `user` is provided). */
  request?: APIRequestContext;
  /** Storage state returned by `registerNewUserViaApi()`. */
  storageState?: RegisteredUserResult['storageState'];
  /** Convenience: pass the full object returned by `registerNewUserViaApi()`. */
  user?: RegisteredUserResult;
  baseUrl?: string;
  locale?: 'ar' | 'en';
  /** Current region ID (default '1' = Riyadh). */
  currentRegionId?: string;
  /** Current city ID (default '0' = Shaqra). */
  currentCityId?: string;
  /** Preferred region ID (default '2' = Makkah). */
  preferredRegionId?: string;
  /** Preferred city ID (default '57' = Jeddah). */
  preferredCityId?: string;
  /** Preferred district ID (default '838' = Al Balad). */
  preferredDistrictId?: string;
  /** Living situation (default 'rent_house' = Rental house). */
  livingSituation?: 'rent_house' | 'own_house';
  /** Step 1 question 1 ("Have you lived outside KSA?" -> No = true). */
  applicantNotLivedOutsideKsa?: boolean;
  /** Step 1 question 2 ("Do family assets exceed limit?" -> No = true). */
  familyAssetsExceed?: boolean;
  /** Step 1 question 3 ("Owned a housing deed?" -> No = true). */
  ownedAHousingDeed?: boolean;
  /** Fallback Hijri DOB used only when NIC mock returns a husband record with null DOB. */
  fallbackHusbandDob?: string;
  /** Throw if the final `eligible_status` is not `'eligible'` (default false so callers can inspect status). */
  requireEligible?: boolean;
  cqrsTimeoutMs?: number;
};

export type EligibilityRuleResult = {
  rule_key?: string;
  details?: string;
  reason_code?: string;
};

export type EligibilityCheckResult = {
  applicationId: string;
  status: string;
  eligibleStatus: string;
  isEligible: boolean;
  familyCategory: string;
  livingSituation: string;
  ruleResults: EligibilityRuleResult[];
};

function resolveApprovedBaseUrl(customBaseUrl?: string): string {
  const environments = DataHelper.readData().environments;
  const candidate = (
    customBaseUrl ??
    environments?.userPortalUrl ??
    process.env.BASE_URL ??
    DEFAULT_PREPROD_BASE_URL
  ).replace(/\/$/, '');

  if (!/pre-|stg|test|staging|dev/i.test(candidate)) {
    throw new Error(
      `Blocked: eligibility API helper is restricted to non-production hosts. Got: ${candidate}`
    );
  }
  return candidate;
}

function buildHeaders(visitorId: string, locale: 'ar' | 'en'): Record<string, string> {
  return {
    accept: 'application/json',
    'accept-language': locale,
    'app-locale': locale,
    'content-type': 'application/json',
    platform: 'web',
    'visitor-id': visitorId,
  };
}

async function delay(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function parseJsonResponse(
  response: Awaited<ReturnType<APIRequestContext['post']>>,
  stepLabel: string
): Promise<Record<string, unknown>> {
  const status = response.status();
  const text = await response.text();
  if (status < 200 || status >= 300) {
    throw new Error(`[Eligibility API] ${stepLabel} failed with HTTP ${status}: ${text.slice(0, 400)}`);
  }
  try {
    return (text ? JSON.parse(text) : {}) as Record<string, unknown>;
  } catch {
    throw new Error(`[Eligibility API] ${stepLabel} returned non-JSON response: ${text.slice(0, 300)}`);
  }
}

async function withTransientRetry(
  action: () => Promise<Awaited<ReturnType<APIRequestContext['post']>>>,
  stepLabel: string
): Promise<Record<string, unknown>> {
  for (let attempt = 1; attempt <= MAX_TRANSIENT_ATTEMPTS; attempt++) {
    const response = await action();
    if (TRANSIENT_HTTP_STATUSES.has(response.status()) && attempt < MAX_TRANSIENT_ATTEMPTS) {
      await delay(1_500 * attempt);
      continue;
    }
    return parseJsonResponse(response, stepLabel);
  }
  throw new Error(`[Eligibility API] ${stepLabel} failed after transient retries`);
}

async function pollExternalDataCqrs(
  apiContext: APIRequestContext,
  baseUrl: string,
  headers: Record<string, string>,
  topic: string,
  requestId: string,
  timeoutMs: number
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const url = `${baseUrl}${ELIGIBILITY_API_ENDPOINTS.cqrsPoll}?topic=${encodeURIComponent(topic)}&request_id=${encodeURIComponent(requestId)}`;
    const body = await withTransientRetry(
      () => apiContext.get(url, { headers }),
      `cqrsPoll (${topic})`
    );
    if (body.status === 'success') {
      return;
    }
    if (body.status === 'failed' || body.status === 'error') {
      throw new Error(`[Eligibility API] CQRS topic "${topic}" failed: ${JSON.stringify(body)}`);
    }
    await delay(1_500);
  }
  throw new Error(
    `[Eligibility API] Timed out polling CQRS topic "${topic}" for request_id "${requestId}"`
  );
}

/**
 * Executes the complete Sakani Government Pre-Prod Eligibility Check API collection
 * for an authenticated beneficiary:
 * 1. Creates the eligibility application (`POST /eligibilityEngineServiceApi/v3/beneficiary_applications`).
 * 2. Polls CQRS `update_external_data` until external NIC/MOJ data sync succeeds.
 * 3. Reads the created eligibility profile (`check_existing_eligibility_profile`).
 * 4. Updates current region/city (`PUT /beneficiary_assets_details`).
 * 5. Submits all Step-1 eligibility questions as "No" (`applicant_not_lived_outside_ksa: true`,
 *    `family_assets_exceed: true`, `owned_a_housing_deed: true`) and housing status as Rental House
 *    (`living_situation: 'rent_house'`) via `PUT /beneficiary_application`.
 * 6. Saves preferred region/city/district (`POST /miscProductsApi/api/v1/preferences`).
 * 7. Runs the eligibility engine (`POST /beneficiary_applications/run_check_eligibility`) and returns the result.
 */
export async function checkEligibilityViaApi(
  options: EligibilityApiOptions
): Promise<EligibilityCheckResult> {
  const baseUrl = resolveApprovedBaseUrl(options.baseUrl);
  const locale = options.locale ?? 'ar';
  const currentRegionId = options.currentRegionId ?? '1';
  const currentCityId = options.currentCityId ?? '0';
  const preferredRegionId = options.preferredRegionId ?? '2';
  const preferredCityId = options.preferredCityId ?? '57';
  const preferredDistrictId = options.preferredDistrictId ?? '838';
  const livingSituation = options.livingSituation ?? 'rent_house';
  const applicantNotLivedOutsideKsa = options.applicantNotLivedOutsideKsa ?? true;
  const familyAssetsExceed = options.familyAssetsExceed ?? true;
  const ownedAHousingDeed = options.ownedAHousingDeed ?? true;
  const fallbackHusbandDob = options.fallbackHusbandDob ?? '1390-7-15';
  const cqrsTimeoutMs = options.cqrsTimeoutMs ?? DEFAULT_CQRS_TIMEOUT_MS;
  const visitorId = crypto.randomUUID();
  const headers = buildHeaders(visitorId, locale);

  const storageState = options.storageState ?? options.user?.storageState;
  if (!options.request && !storageState) {
    throw new Error(
      '[Eligibility API] Provide either `request` (authenticated APIRequestContext), `storageState`, or `user` from registerNewUserViaApi().'
    );
  }

  const ownsContext = !options.request;
  const apiContext =
    options.request ??
    (await playwrightRequest.newContext({
      baseURL: baseUrl,
      storageState,
      ignoreHTTPSErrors: true,
    }));

  try {
    // 1. Create / initialize eligibility application & trigger external data sync
    const createBody = await withTransientRetry(
      () =>
        apiContext.post(`${baseUrl}${ELIGIBILITY_API_ENDPOINTS.createApplication}`, {
          headers,
          data: {},
        }),
      'beneficiary_applications/create'
    );

    const requestId = String(createBody.request_id ?? '');
    const topic = String(createBody.topic ?? 'update_external_data');
    if (requestId) {
      // 2. Wait for CQRS update_external_data completion
      await pollExternalDataCqrs(apiContext, baseUrl, headers, topic, requestId, cqrsTimeoutMs);
    }

    // 3. Fetch created eligibility profile (applicationId, any deeds or family members)
    const profileBody = await withTransientRetry(
      () =>
        apiContext.post(`${baseUrl}${ELIGIBILITY_API_ENDPOINTS.checkExistingProfile}`, {
          headers,
          data: {},
        }),
      'check_existing_eligibility_profile'
    );

    const profileData = profileBody.data as Record<string, unknown> | null | undefined;
    const applicationId = String(profileData?.id ?? '');
    if (!applicationId) {
      throw new Error(
        `[Eligibility API] check_existing_eligibility_profile did not return an application id: ${JSON.stringify(profileBody)}`
      );
    }

    const included = Array.isArray(profileBody.included)
      ? (profileBody.included as Array<Record<string, unknown>>)
      : [];

    // Prepare deeds payload if NIC/MOJ returned any deeds on this mock profile
    const deedsPayload = included
      .filter((item) => item.type === 'deeds')
      .map((item) => {
        const attrs = (item.attributes ?? {}) as Record<string, unknown>;
        return {
          id: Number(attrs.id ?? item.id),
          deed_number: String(attrs.deed_number ?? ''),
          owner_name: String(attrs.owner_name ?? ''),
          deed_type: String(attrs.deed_type ?? 'commercial'),
          construction_status: attrs.construction_status ?? null,
          housing_moj_service: null,
        };
      });

    // If NIC mock returned a husband family member, validate DOB so submission does not 422
    const husbandEntry = included.find((item) => {
      if (item.type !== 'family_members') return false;
      const attrs = (item.attributes ?? {}) as Record<string, unknown>;
      return attrs.family_member_type === 'husband';
    });

    let husbandRelationship: { data: { national_id_number: string; date_of_birth: string } } | undefined;
    if (husbandEntry) {
      const hAttrs = (husbandEntry.attributes ?? {}) as Record<string, unknown>;
      const husbandId = String(hAttrs.national_id_number ?? '');
      const husbandDob = String(hAttrs.date_of_birth || fallbackHusbandDob);
      if (husbandId) {
        await withTransientRetry(
          () =>
            apiContext.post(`${baseUrl}${ELIGIBILITY_API_ENDPOINTS.validateHusbandInfo}`, {
              headers,
              data: {
                data: {
                  attributes: {
                    husband: {
                      national_id_number: husbandId,
                      date_of_birth: husbandDob,
                    },
                  },
                },
              },
            }),
          'valid_husband_info'
        );
        husbandRelationship = {
          data: {
            national_id_number: husbandId,
            date_of_birth: husbandDob,
          },
        };
      }
    }

    // 4. Save current residency region & city
    await withTransientRetry(
      () =>
        apiContext.put(`${baseUrl}${ELIGIBILITY_API_ENDPOINTS.updateAssetsDetails}`, {
          headers,
          data: {
            data: {
              id: '',
              type: 'beneficiary_assets_details',
              attributes: {},
              relationships: {
                beneficiary: {
                  data: {
                    region_id: currentRegionId,
                    city_id: currentCityId,
                  },
                },
              },
            },
          },
        }),
      'beneficiary_assets_details/update'
    );

    // 5. Submit all "No" answers in Step 1 + Rental House housing status
    const relationships: Record<string, unknown> = {
      family_members: {},
      deeds: { data: deedsPayload },
      additional_data: { data: {} },
    };
    if (husbandRelationship) {
      relationships.husband = husbandRelationship;
    }

    await withTransientRetry(
      () =>
        apiContext.put(`${baseUrl}${ELIGIBILITY_API_ENDPOINTS.updateApplication}`, {
          headers,
          data: {
            data: {
              id: applicationId,
              type: 'beneficiary_applications',
              attributes: {
                applicant_not_lived_outside_ksa: applicantNotLivedOutsideKsa,
                family_assets_exceed: familyAssetsExceed,
                owned_a_housing_deed: ownedAHousingDeed,
                living_situation: livingSituation,
              },
              relationships,
            },
          },
        }),
      'beneficiary_application/update'
    );

    // 6. Save preferred region, city, and district
    await withTransientRetry(
      () =>
        apiContext.post(`${baseUrl}${ELIGIBILITY_API_ENDPOINTS.savePreferences}`, {
          headers,
          data: {
            data: {
              attributes: {
                preferred_region_id: preferredRegionId,
                preferred_city_id: preferredCityId,
                preferred_district_id: preferredDistrictId,
              },
            },
          },
        }),
      'preferences/save'
    );

    // 7. Run Eligibility Engine evaluation
    const runBody = await withTransientRetry(
      () =>
        apiContext.post(`${baseUrl}${ELIGIBILITY_API_ENDPOINTS.runCheckEligibility}`, {
          headers,
          data: {},
        }),
      'run_check_eligibility'
    );

    const runData = (runBody.data ?? {}) as Record<string, unknown>;
    const runAttrs = (runData.attributes ?? {}) as Record<string, unknown>;
    const status = String(runAttrs.status ?? '');
    const eligibleStatus = String(runAttrs.eligible_status ?? '');
    const familyCategory = String(runAttrs.family_category ?? '');
    const ruleResults = Array.isArray(runAttrs.rule_results)
      ? (runAttrs.rule_results as EligibilityRuleResult[])
      : [];
    const isEligible = eligibleStatus.toLowerCase() === 'eligible';

    if (options.requireEligible && !isEligible) {
      throw new Error(
        `[Eligibility API] Eligibility check completed with eligible_status="${eligibleStatus}" (family_category="${familyCategory}", rules=${JSON.stringify(ruleResults)})`
      );
    }

    return {
      applicationId: String(runData.id ?? applicationId),
      status,
      eligibleStatus,
      isEligible,
      familyCategory,
      livingSituation,
      ruleResults,
    };
  } finally {
    if (ownsContext) {
      await apiContext.dispose();
    }
  }
}
