import crypto from 'crypto';
import { APIRequestContext, request as playwrightRequest } from '@playwright/test';
import { DataHelper } from '@helpers/DataHelper';

const DEFAULT_PREPROD_BASE_URL = 'https://pre-sakani-fe.housingapps.sa';
const DEFAULT_OTP = '1234';
const PREPROD_TURNSTILE_SITE_KEY = '1x00000000000000000000BB';
const PREPROD_TURNSTILE_TEST_TOKEN = 'XXXX.DUMMY.TOKEN.XXXX';
const DEFAULT_MAX_RETRIES = 5;
const DEFAULT_IAM_TIMEOUT_MS = 120_000;
const TRANSIENT_HTTP_STATUSES = new Set([502, 503, 504]);
const MAX_TRANSIENT_ATTEMPTS = 3;

export const REGISTRATION_API_ENDPOINTS = {
  captchaValidate: '/captchaApi/grecaptcha/validate',
  checkSession: '/authApi/api/v4/beneficiary_session/check',
  initiateIam: '/authApi/api/v4/iam',
  cqrsPoll: '/sakani-queries-service/cqrs-res',
  checkIam: '/authApi/api/v4/iam/check',
  verifyUniqueResource: '/authApi/api/v4/beneficiary_registration/verify_uniq_resource',
  requestOtp: '/authApi/api/v4/otp/request',
  validateOtp: '/authApi/api/v4/otp/validate',
  registerSession: '/api/session/register',
  requestEmailVerification: '/mainIntermediaryApi/v5/beneficiary/email_verifications/request_email',
  acceptTermsAndConditions: '/authApi/api/v4/terms_and_conditions/accept',
  beneficiaryProfile:
    '/mainIntermediaryApi/v4/beneficiary/me?include=beneficiary_assets_detail,beneficiary_application,active_booking,active_subsidy_contract,active_booking_session,applicable_online_lending_booking',
} as const;

export type RegistrationApiOptions = {
  request?: APIRequestContext;
  baseUrl?: string;
  locale?: 'ar' | 'en';
  otp?: string;
  nationalIdPrefix?: string;
  iamTimeoutMs?: number;
  maxUniqueRetries?: number;
};

export type RegisteredUserResult = {
  nationalId: string;
  encryptedNationalId: string;
  phoneNumber: string;
  email: string;
  fullName: string;
  nationality: string;
  dateOfBirth: string;
  otp: string;
  otpUuid: string;
  iamToken: string;
  termsAccepted: boolean;
  authenticated: boolean;
  storageState: Awaited<ReturnType<APIRequestContext['storageState']>>;
};

export function generateRandomNationalId(prefix: string = '1300'): string {
  const remainingDigits = 10 - prefix.length;
  if (remainingDigits <= 0) {
    throw new Error(`Invalid nationalIdPrefix "${prefix}": must be shorter than 10 digits`);
  }
  const min = 10 ** (remainingDigits - 1);
  const max = 10 ** remainingDigits;
  const randomSuffix = String(crypto.randomInt(min, max));
  return `${prefix}${randomSuffix}`;
}

const SAUDI_MOBILE_PREFIXES = ['50', '53', '54', '55', '56', '58', '59'] as const;

export function generateRandomSaudiPhone(): string {
  const prefix = SAUDI_MOBILE_PREFIXES[crypto.randomInt(0, SAUDI_MOBILE_PREFIXES.length)];
  const randomSevenDigits = String(crypto.randomInt(1_000_000, 10_000_000));
  return `+966${prefix}${randomSevenDigits}`;
}

export function generateRandomEmail(): string {
  const randomPart = crypto.randomBytes(4).toString('hex');
  const timestampPart = Date.now().toString(36);
  return `sakani.${timestampPart}.${randomPart}@testmail.sa`;
}

function resolveApprovedBaseUrl(customBaseUrl?: string): string {
  const environments = DataHelper.readData().environments;
  const candidate = (
    customBaseUrl ??
    environments?.userPortalUrl ??
    process.env.BASE_URL ??
    DEFAULT_PREPROD_BASE_URL
  ).replace(/\/$/, '');

  if (!/pre-|stg|test|staging|dev/i.test(candidate)) {
    throw new Error(`Blocked: registration API helper is restricted to non-production hosts. Got: ${candidate}`);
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
    throw new Error(`[Registration API] ${stepLabel} failed with HTTP ${status}: ${text.slice(0, 400)}`);
  }
  try {
    return (text ? JSON.parse(text) : {}) as Record<string, unknown>;
  } catch {
    throw new Error(`[Registration API] ${stepLabel} returned non-JSON response: ${text.slice(0, 300)}`);
  }
}

async function withTransientRetry(
  action: () => Promise<Awaited<ReturnType<APIRequestContext['post']>>>,
  stepLabel: string
): Promise<Record<string, unknown>> {
  let lastError: Error | undefined;
  for (let attempt = 1; attempt <= MAX_TRANSIENT_ATTEMPTS; attempt++) {
    const response = await action();
    const status = response.status();
    if (TRANSIENT_HTTP_STATUSES.has(status) && attempt < MAX_TRANSIENT_ATTEMPTS) {
      await delay(1_500 * attempt);
      continue;
    }
    try {
      return await parseJsonResponse(response, stepLabel);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      throw lastError;
    }
  }
  throw lastError ?? new Error(`[Registration API] ${stepLabel} failed after transient retries`);
}

async function getRecaptchaAuthToken(
  apiContext: APIRequestContext,
  baseUrl: string,
  headers: Record<string, string>,
  identifier: string,
  action: 'beneficiary_login' | 'beneficiary_contact_update'
): Promise<string> {
  const body = await withTransientRetry(
    () =>
      apiContext.post(`${baseUrl}${REGISTRATION_API_ENDPOINTS.captchaValidate}`, {
        headers,
        data: {
          data: {
            attributes: {
              action,
              identifier,
              recaptcha_challenge: PREPROD_TURNSTILE_TEST_TOKEN,
              recaptcha_type: 'turnstile',
              site_key: PREPROD_TURNSTILE_SITE_KEY,
            },
          },
        },
      }),
    `captchaValidate (${action})`
  );
  const dataObj = body.data as Record<string, unknown> | undefined;
  const attrs = dataObj?.attributes as Record<string, unknown> | undefined;
  const token = attrs?.recaptcha_auth_token;

  if (typeof token !== 'string' || !token) {
    throw new Error(`[Registration API] captchaValidate (${action}) did not return recaptcha_auth_token`);
  }
  return token;
}

async function pollCqrs<T extends Record<string, unknown>>(
  apiContext: APIRequestContext,
  baseUrl: string,
  headers: Record<string, string>,
  topic: string,
  requestId: string,
  timeoutMs: number,
  intervalMs: number,
  onStillWaiting?: () => Promise<void>
): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  let attempt = 0;

  while (Date.now() < deadline) {
    attempt += 1;
    const url = `${baseUrl}${REGISTRATION_API_ENDPOINTS.cqrsPoll}?topic=${encodeURIComponent(topic)}&request_id=${encodeURIComponent(requestId)}`;
    const response = await apiContext.get(url, { headers });
    const body = await parseJsonResponse(response, `cqrsPoll (${topic})`);

    if (body.status === 'success' && body.data) {
      return body as T;
    }
    if (body.status === 'failed' || body.status === 'error') {
      throw new Error(`[Registration API] CQRS topic "${topic}" failed: ${JSON.stringify(body)}`);
    }

    if (onStillWaiting && attempt > 1) {
      await onStillWaiting();
    }
    await delay(intervalMs);
  }

  throw new Error(`[Registration API] Timed out polling CQRS topic "${topic}" for request_id "${requestId}"`);
}

/**
 * Executes the complete Sakani Government Pre-Prod beneficiary registration API collection:
 * 1. Generates a fresh random 10-digit National ID starting with 1300 and verifies it is unregistered.
 * 2. Initiates Nafath IAM verification and polls CQRS until COMPLETED to fetch identity details.
 * 3. Generates unique random Saudi phone (+9665xxxxxxxx) and email and verifies uniqueness.
 * 4. Requests phone verification OTP and validates it with OTP 1234.
 * 5. Registers the user session (/api/session/register) and captures authenticated cookies.
 * 6. Triggers email verification request and accepts Terms & Conditions for the new user.
 * 7. Confirms authenticated profile via /beneficiary/me and returns user details + storageState.
 */
export async function registerNewUserViaApi(
  options: RegistrationApiOptions = {}
): Promise<RegisteredUserResult> {
  const baseUrl = resolveApprovedBaseUrl(options.baseUrl);
  const locale = options.locale ?? 'ar';
  const otp = options.otp ?? DEFAULT_OTP;
  const iamTimeoutMs = options.iamTimeoutMs ?? DEFAULT_IAM_TIMEOUT_MS;
  const maxUniqueRetries = options.maxUniqueRetries ?? DEFAULT_MAX_RETRIES;
  const visitorId = crypto.randomUUID();
  const headers = buildHeaders(visitorId, locale);

  const ownsContext = !options.request;
  const apiContext =
    options.request ??
    (await playwrightRequest.newContext({
      baseURL: baseUrl,
      ignoreHTTPSErrors: true,
    }));

  try {
    // 1. Find an unregistered random National ID starting with the configured prefix (default 1300)
    const idPrefix = options.nationalIdPrefix ?? '1300';
    let nationalId = '';
    for (let attempt = 1; attempt <= maxUniqueRetries; attempt++) {
      const candidateId = generateRandomNationalId(idPrefix);
      const recaptchaToken = await getRecaptchaAuthToken(
        apiContext,
        baseUrl,
        headers,
        candidateId,
        'beneficiary_login'
      );
      const checkRes = await apiContext.post(`${baseUrl}${REGISTRATION_API_ENDPOINTS.checkSession}`, {
        headers,
        data: {
          data: { attributes: { username: candidateId } },
          recaptcha_auth_token: recaptchaToken,
        },
      });
      const checkBody = await parseJsonResponse(checkRes, 'beneficiary_session/check');
      const attrs = (checkBody.data as Record<string, unknown> | undefined)?.attributes as
        | Record<string, unknown>
        | undefined;

      if (!attrs?.registration_status) {
        nationalId = candidateId;
        break;
      }
    }

    if (!nationalId) {
      throw new Error(
        `[Registration API] Could not find an unregistered 1300xxxxxx National ID after ${maxUniqueRetries} attempts`
      );
    }

    // 2. Initiate Nafath IAM request
    const iamInitToken = await getRecaptchaAuthToken(
      apiContext,
      baseUrl,
      headers,
      nationalId,
      'beneficiary_login'
    );
    const iamInitRes = await apiContext.post(`${baseUrl}${REGISTRATION_API_ENDPOINTS.initiateIam}`, {
      headers,
      data: {
        data: { attributes: { national_id_number: nationalId } },
        recaptcha_auth_token: iamInitToken,
      },
    });
    const iamInitBody = await parseJsonResponse(iamInitRes, 'iam/initiate');
    const iamInitData = iamInitBody.data as Record<string, unknown>;
    const iamSendRequestId = String(iamInitData.request_id ?? '');
    const iamSendTopic = String(iamInitData.topic ?? 'iam_send_request.completed');

    if (!iamSendRequestId) {
      throw new Error('[Registration API] iam/initiate did not return request_id');
    }

    // 3. Poll CQRS for Nafath transaction (random + transId)
    const iamSendResult = await pollCqrs(
      apiContext,
      baseUrl,
      headers,
      iamSendTopic,
      iamSendRequestId,
      iamTimeoutMs,
      2_000
    );
    const iamSendData = iamSendResult.data as Record<string, unknown>;
    const nafathRandom = String(iamSendData.random ?? '');
    const transId = String(iamSendData.transId ?? '');
    const firstPollingAfterSec = Number(iamSendData.first_polling_after ?? 4);
    const checkPollingIntervalSec = Number(iamSendData.check_polling_interval ?? 5);

    if (!nafathRandom || !transId) {
      throw new Error(`[Registration API] Missing random/transId in iam_send_request.completed: ${JSON.stringify(iamSendData)}`);
    }

    // 4. Trigger Nafath IAM check and poll CQRS until COMPLETED
    await delay(Math.max(2_000, firstPollingAfterSec * 1_000));

    const triggerIamCheck = async (): Promise<string> => {
      const checkIamToken = await getRecaptchaAuthToken(
        apiContext,
        baseUrl,
        headers,
        nationalId,
        'beneficiary_login'
      );
      const checkIamRes = await apiContext.post(`${baseUrl}${REGISTRATION_API_ENDPOINTS.checkIam}`, {
        headers,
        data: {
          data: {
            attributes: {
              national_id_number: nationalId,
              random: nafathRandom,
              transaction_id: transId,
            },
          },
          recaptcha_auth_token: checkIamToken,
        },
      });
      const checkIamBody = await parseJsonResponse(checkIamRes, 'iam/check');
      const checkIamData = checkIamBody.data as Record<string, unknown>;
      return String(checkIamData.topic ?? 'iam_check.completed');
    };

    const iamCheckTopic = await triggerIamCheck();
    const iamCheckResult = await pollCqrs(
      apiContext,
      baseUrl,
      headers,
      iamCheckTopic,
      transId,
      iamTimeoutMs,
      Math.max(3_000, checkPollingIntervalSec * 1_000),
      async () => {
        await triggerIamCheck();
      }
    );

    const iamCompletedData = iamCheckResult.data as Record<string, unknown>;
    const iamToken = String(iamCompletedData.iam_token ?? '');
    const encryptedNationalId = String(iamCompletedData.encrypted_national_id_number ?? '');
    const dateOfBirth = String(iamCompletedData.date_of_birth ?? '');
    const details = (iamCompletedData.details ?? {}) as Record<string, unknown>;
    const fullName = String(details.full_name ?? '');
    const nationality = String(details.nationality ?? '');

    if (!iamToken || !encryptedNationalId) {
      throw new Error(`[Registration API] Incomplete IAM identity response: ${JSON.stringify(iamCompletedData)}`);
    }

    // 5. Generate unique random phone & email and verify neither already exists
    let phoneNumber = '';
    let email = '';
    for (let attempt = 1; attempt <= maxUniqueRetries; attempt++) {
      const candidatePhone = phoneNumber || generateRandomSaudiPhone();
      const candidateEmail = email || generateRandomEmail();
      const uniqToken = await getRecaptchaAuthToken(
        apiContext,
        baseUrl,
        headers,
        nationalId,
        'beneficiary_contact_update'
      );
      const uniqRes = await apiContext.post(`${baseUrl}${REGISTRATION_API_ENDPOINTS.verifyUniqueResource}`, {
        headers,
        data: {
          data: {
            attributes: {
              email_address: candidateEmail,
              phone_number: candidatePhone,
            },
          },
          recaptcha_auth_token: uniqToken,
        },
      });
      const uniqBody = await parseJsonResponse(uniqRes, 'verify_uniq_resource');
      const uniqAttrs = (uniqBody.data as Record<string, unknown> | undefined)?.attributes as
        | Record<string, unknown>
        | undefined;

      const emailExists = Boolean(uniqAttrs?.email_address_exists);
      const phoneExists = Boolean(uniqAttrs?.phone_number_exists);

      if (!emailExists && !phoneExists) {
        email = candidateEmail;
        phoneNumber = candidatePhone;
        break;
      }

      if (emailExists) email = '';
      if (phoneExists) phoneNumber = '';
    }

    if (!email || !phoneNumber) {
      throw new Error(
        `[Registration API] Could not verify unique email and phone number after ${maxUniqueRetries} attempts`
      );
    }

    // 6. Request phone verification OTP (retries transient 502/503/504 with fresh token)
    const otpReqBody = await withTransientRetry(async () => {
      const otpReqToken = await getRecaptchaAuthToken(
        apiContext,
        baseUrl,
        headers,
        nationalId,
        'beneficiary_login'
      );
      return apiContext.post(`${baseUrl}${REGISTRATION_API_ENDPOINTS.requestOtp}`, {
        headers,
        data: {
          data: {
            attributes: {
              user_identity_number: nationalId,
              user_type: 'beneficiary',
              otp_action: 'verify_phone_number',
              iam_token: iamToken,
              phone_number: phoneNumber,
            },
          },
          recaptcha_auth_token: otpReqToken,
        },
      });
    }, 'otp/request');
    const otpUuid = String((otpReqBody.data as Record<string, unknown> | undefined)?.id ?? '');

    if (!otpUuid) {
      throw new Error('[Registration API] otp/request did not return an OTP UUID');
    }

    // 7. Validate OTP (default 1234)
    await withTransientRetry(async () => {
      const otpValToken = await getRecaptchaAuthToken(
        apiContext,
        baseUrl,
        headers,
        nationalId,
        'beneficiary_login'
      );
      return apiContext.post(`${baseUrl}${REGISTRATION_API_ENDPOINTS.validateOtp}`, {
        headers,
        data: {
          data: {
            attributes: {
              user_identity_number: nationalId,
              otp,
              id: otpUuid,
            },
          },
          recaptcha_auth_token: otpValToken,
        },
      });
    }, 'otp/validate');

    // 8. Complete registration and establish authenticated session cookie
    const registerBody = await withTransientRetry(
      () =>
        apiContext.post(`${baseUrl}${REGISTRATION_API_ENDPOINTS.registerSession}`, {
          headers,
          data: {
            data: {
              attributes: {
                full_name: fullName,
                nationality,
                email,
                phone_number: phoneNumber,
                otp_uuid: otpUuid,
                encrypted_national_id_number: encryptedNationalId,
                is_email_verified: false,
                is_iam_register: true,
                national_id_number: nationalId,
              },
            },
            iam_token: iamToken,
          },
        }),
      'api/session/register'
    );
    const authenticated = Boolean(registerBody.authenticated);
    if (!authenticated) {
      throw new Error(`[Registration API] api/session/register did not return authenticated=true: ${JSON.stringify(registerBody)}`);
    }

    // 9. Trigger email verification request for the new beneficiary
    await withTransientRetry(
      () =>
        apiContext.post(`${baseUrl}${REGISTRATION_API_ENDPOINTS.requestEmailVerification}`, {
          headers,
          data: {
            data: {
              attributes: {
                platform: 'gov',
              },
            },
          },
        }),
      'email_verifications/request_email'
    );

    // 10. Accept terms and conditions for the new user
    const acceptTermsBody = await withTransientRetry(
      () =>
        apiContext.post(`${baseUrl}${REGISTRATION_API_ENDPOINTS.acceptTermsAndConditions}`, {
          headers,
          data: {},
        }),
      'terms_and_conditions/accept'
    );
    const termsAttrs = (acceptTermsBody.data as Record<string, unknown> | undefined)?.attributes as
      | Record<string, unknown>
      | undefined;
    const termsAccepted = Boolean(termsAttrs?.terms_and_conditions_accepted);
    if (!termsAccepted) {
      throw new Error(
        `[Registration API] terms_and_conditions/accept did not confirm acceptance: ${JSON.stringify(acceptTermsBody)}`
      );
    }

    // 11. Confirm newly registered beneficiary profile is accessible
    await withTransientRetry(
      () => apiContext.get(`${baseUrl}${REGISTRATION_API_ENDPOINTS.beneficiaryProfile}`, { headers }),
      'beneficiary/me'
    );

    const storageState = await apiContext.storageState();

    return {
      nationalId,
      encryptedNationalId,
      phoneNumber,
      email,
      fullName,
      nationality,
      dateOfBirth,
      otp,
      otpUuid,
      iamToken,
      termsAccepted,
      authenticated,
      storageState,
    };
  } finally {
    if (ownsContext) {
      await apiContext.dispose();
    }
  }
}
