import crypto from 'crypto';
import {
  APIRequestContext,
  BrowserContext,
  Page,
  request as playwrightRequest,
} from '@playwright/test';
import { DataHelper } from '@helpers/DataHelper';
import { REGISTRATION_API_ENDPOINTS } from './RegistrationApiHelper';

const DEFAULT_PREPROD_BASE_URL = 'https://pre-sakani-fe.housingapps.sa';
const PREPROD_TURNSTILE_SITE_KEY = '1x00000000000000000000BB';
const PREPROD_TURNSTILE_TEST_TOKEN = 'XXXX.DUMMY.TOKEN.XXXX';
const DEFAULT_IAM_TIMEOUT_MS = 120_000;
const TRANSIENT_HTTP_STATUSES = new Set([502, 503, 504]);
const MAX_TRANSIENT_ATTEMPTS = 3;

export const LOGIN_API_ENDPOINTS = {
  captchaValidate: REGISTRATION_API_ENDPOINTS.captchaValidate,
  checkSession: REGISTRATION_API_ENDPOINTS.checkSession,
  initiateIam: REGISTRATION_API_ENDPOINTS.initiateIam,
  cqrsPoll: REGISTRATION_API_ENDPOINTS.cqrsPoll,
  checkIam: REGISTRATION_API_ENDPOINTS.checkIam,
  sessionLogin: '/api/session/login',
  sessionStatus: '/api/session',
  acceptTermsAndConditions: REGISTRATION_API_ENDPOINTS.acceptTermsAndConditions,
  beneficiaryProfile: REGISTRATION_API_ENDPOINTS.beneficiaryProfile,
} as const;

export type LoginApiOptions = {
  /** Optional existing APIRequestContext; a temporary one is created and disposed if omitted. */
  request?: APIRequestContext;
  /** Optional Playwright BrowserContext — when provided, authenticated cookies are injected automatically. */
  context?: BrowserContext;
  /** Optional Playwright Page — when provided, sets `accept_cookies=true` in localStorage automatically. */
  page?: Page;
  baseUrl?: string;
  locale?: 'ar' | 'en';
  iamTimeoutMs?: number;
};

export type LoginSessionResult = {
  userId: string;
  encryptedNationalId: string;
  fullName: string;
  iamToken: string;
  authenticated: boolean;
  termsAccepted: boolean;
  storageState: Awaited<ReturnType<APIRequestContext['storageState']>>;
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
      `Blocked: login API helper is restricted to non-production hosts. Got: ${candidate}`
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
    throw new Error(`[Login API] ${stepLabel} failed with HTTP ${status}: ${text.slice(0, 400)}`);
  }
  try {
    return (text ? JSON.parse(text) : {}) as Record<string, unknown>;
  } catch {
    throw new Error(`[Login API] ${stepLabel} returned non-JSON response: ${text.slice(0, 300)}`);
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
  throw new Error(`[Login API] ${stepLabel} failed after transient retries`);
}

async function getRecaptchaAuthToken(
  apiContext: APIRequestContext,
  baseUrl: string,
  headers: Record<string, string>,
  identifier: string
): Promise<string> {
  const body = await withTransientRetry(
    () =>
      apiContext.post(`${baseUrl}${LOGIN_API_ENDPOINTS.captchaValidate}`, {
        headers,
        data: {
          data: {
            attributes: {
              action: 'beneficiary_login',
              identifier,
              recaptcha_challenge: PREPROD_TURNSTILE_TEST_TOKEN,
              recaptcha_type: 'turnstile',
              site_key: PREPROD_TURNSTILE_SITE_KEY,
            },
          },
        },
      }),
    'captchaValidate (beneficiary_login)'
  );
  const dataObj = body.data as Record<string, unknown> | undefined;
  const attrs = dataObj?.attributes as Record<string, unknown> | undefined;
  const token = attrs?.recaptcha_auth_token;

  if (typeof token !== 'string' || !token) {
    throw new Error('[Login API] captchaValidate did not return recaptcha_auth_token');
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
    const url = `${baseUrl}${LOGIN_API_ENDPOINTS.cqrsPoll}?topic=${encodeURIComponent(topic)}&request_id=${encodeURIComponent(requestId)}`;
    const body = await withTransientRetry(
      () => apiContext.get(url, { headers }),
      `cqrsPoll (${topic})`
    );

    if (body.status === 'success' && body.data) {
      return body as T;
    }
    if (body.status === 'failed' || body.status === 'error') {
      throw new Error(`[Login API] CQRS topic "${topic}" failed: ${JSON.stringify(body)}`);
    }

    if (onStillWaiting && attempt > 1) {
      await onStillWaiting();
    }
    await delay(intervalMs);
  }

  throw new Error(`[Login API] Timed out polling CQRS topic "${topic}" for request_id "${requestId}"`);
}

/**
 * Applies a captured `LoginSessionResult` onto a Playwright managed `{ context, page }`
 * so the browser lands directly authenticated without going through the login UI.
 */
export async function applyLoginSessionToBrowser(
  context: BrowserContext,
  storageState: LoginSessionResult['storageState'],
  page?: Page
): Promise<void> {
  if (storageState.cookies.length > 0) {
    await context.addCookies(storageState.cookies);
  }
  if (page) {
    await page.addInitScript((origins) => {
      window.localStorage.setItem('accept_cookies', 'true');
      for (const originEntry of origins) {
        if (window.location.origin === originEntry.origin) {
          for (const item of originEntry.localStorage) {
            window.localStorage.setItem(item.name, item.value);
          }
        }
      }
    }, storageState.origins);
  }
}

/**
 * Authenticates an existing Sakani Government Pre-Prod beneficiary via Nafath APIs
 * (bypassing the slow ~60-90s UI polling screen) and returns the authenticated `storageState`.
 *
 * Usage:
 *   const session = await loginWithNafathViaApi('1321006503');
 *   // Or inject directly into a Playwright test's managed { context, page }:
 *   const session = await loginWithNafathViaApi('1321006503', { context, page });
 */
export async function loginWithNafathViaApi(
  userId: string,
  options: LoginApiOptions = {}
): Promise<LoginSessionResult> {
  const normalizedUserId = userId.trim();
  if (!/^\d{10}$/.test(normalizedUserId)) {
    throw new Error(`[Login API] Invalid userId: expected a 10-digit National ID.`);
  }

  const baseUrl = resolveApprovedBaseUrl(options.baseUrl);
  const locale = options.locale ?? 'ar';
  const iamTimeoutMs = options.iamTimeoutMs ?? DEFAULT_IAM_TIMEOUT_MS;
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
    // 1. Check user registration & terms status
    const checkBody = await withTransientRetry(async () => {
      const token = await getRecaptchaAuthToken(apiContext, baseUrl, headers, normalizedUserId);
      return apiContext.post(`${baseUrl}${LOGIN_API_ENDPOINTS.checkSession}`, {
        headers,
        data: {
          data: { attributes: { username: normalizedUserId } },
          recaptcha_auth_token: token,
        },
      });
    }, 'beneficiary_session/check');

    const checkAttrs = (checkBody.data as Record<string, unknown> | undefined)?.attributes as
      | Record<string, unknown>
      | undefined;
    if (!checkAttrs?.registration_status) {
      throw new Error(
        '[Login API] Provided userId is not registered yet; use registerNewUserViaApi() for unregistered accounts.'
      );
    }
    let termsAccepted = Boolean(checkAttrs.terms_and_conditions_accepted);

    // 2. Initiate Nafath IAM request
    const iamInitBody = await withTransientRetry(async () => {
      const token = await getRecaptchaAuthToken(apiContext, baseUrl, headers, normalizedUserId);
      return apiContext.post(`${baseUrl}${LOGIN_API_ENDPOINTS.initiateIam}`, {
        headers,
        data: {
          data: { attributes: { national_id_number: normalizedUserId } },
          recaptcha_auth_token: token,
        },
      });
    }, 'iam/initiate');

    const iamInitData = (iamInitBody.data ?? {}) as Record<string, unknown>;
    const iamSendRequestId = String(iamInitData.request_id ?? '');
    const iamSendTopic = String(iamInitData.topic ?? 'iam_send_request.completed');
    if (!iamSendRequestId) {
      throw new Error('[Login API] iam/initiate did not return request_id');
    }

    // 3. Poll CQRS for Nafath transaction (random + transId)
    const iamSendResult = await pollCqrs(
      apiContext,
      baseUrl,
      headers,
      iamSendTopic,
      iamSendRequestId,
      iamTimeoutMs,
      1_500
    );
    const iamSendData = (iamSendResult.data ?? {}) as Record<string, unknown>;
    const nafathRandom = String(iamSendData.random ?? '');
    const transId = String(iamSendData.transId ?? '');
    const checkCallAfterSec = Number(iamSendData.check_api_call_after ?? 2);
    const checkPollingIntervalSec = Number(iamSendData.check_polling_interval ?? 4);

    if (!nafathRandom || !transId) {
      throw new Error(
        `[Login API] Missing random/transId in iam_send_request.completed: ${JSON.stringify(iamSendData)}`
      );
    }

    // 4. Trigger iam/check promptly after check_api_call_after and poll iam_check.completed
    await delay(Math.max(1_500, checkCallAfterSec * 1_000));

    const triggerIamCheck = async (): Promise<string> => {
      const checkIamBody = await withTransientRetry(async () => {
        const token = await getRecaptchaAuthToken(apiContext, baseUrl, headers, normalizedUserId);
        return apiContext.post(`${baseUrl}${LOGIN_API_ENDPOINTS.checkIam}`, {
          headers,
          data: {
            data: {
              attributes: {
                national_id_number: normalizedUserId,
                random: nafathRandom,
                transaction_id: transId,
              },
            },
            recaptcha_auth_token: token,
          },
        });
      }, 'iam/check');
      const checkIamData = (checkIamBody.data ?? {}) as Record<string, unknown>;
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
      Math.max(2_500, checkPollingIntervalSec * 1_000),
      async () => {
        await triggerIamCheck();
      }
    );

    const iamCompletedData = (iamCheckResult.data ?? {}) as Record<string, unknown>;
    const iamToken = String(iamCompletedData.iam_token ?? '');
    const encryptedNationalId = String(iamCompletedData.encrypted_national_id_number ?? '');
    const details = (iamCompletedData.details ?? {}) as Record<string, unknown>;
    const fullName = String(details.full_name ?? '');

    if (!iamToken) {
      throw new Error(`[Login API] iam_check.completed did not return iam_token: ${JSON.stringify(iamCompletedData)}`);
    }

    // 5. Exchange iam_token for authenticated session cookie (/api/session/login)
    const loginBody = await withTransientRetry(
      () =>
        apiContext.post(`${baseUrl}${LOGIN_API_ENDPOINTS.sessionLogin}`, {
          headers,
          data: {
            data: {
              attributes: {
                national_id_number: normalizedUserId,
                iam_token: iamToken,
              },
            },
          },
        }),
      'api/session/login'
    );
    const authenticated = Boolean(loginBody.authenticated);
    if (!authenticated) {
      throw new Error(
        `[Login API] api/session/login did not return authenticated=true: ${JSON.stringify(loginBody)}`
      );
    }

    // 6. Accept terms & conditions automatically if not yet accepted
    if (!termsAccepted) {
      const termsBody = await withTransientRetry(
        () =>
          apiContext.post(`${baseUrl}${LOGIN_API_ENDPOINTS.acceptTermsAndConditions}`, {
            headers,
            data: {},
          }),
        'terms_and_conditions/accept'
      );
      const termsAttrs = (termsBody.data as Record<string, unknown> | undefined)?.attributes as
        | Record<string, unknown>
        | undefined;
      termsAccepted = Boolean(termsAttrs?.terms_and_conditions_accepted);
    }

    // 7. Verify authenticated session & profile
    const sessionBody = await withTransientRetry(
      () => apiContext.get(`${baseUrl}${LOGIN_API_ENDPOINTS.sessionStatus}`, { headers }),
      'api/session'
    );
    if (!sessionBody.authenticated) {
      throw new Error('[Login API] Session cookie check (/api/session) returned authenticated=false');
    }

    await withTransientRetry(
      () => apiContext.get(`${baseUrl}${LOGIN_API_ENDPOINTS.beneficiaryProfile}`, { headers }),
      'beneficiary/me'
    );

    const storageState = await apiContext.storageState();

    // 8. Optionally inject directly into the caller's Playwright browser context/page
    if (options.context) {
      await applyLoginSessionToBrowser(options.context, storageState, options.page);
    }

    return {
      userId: normalizedUserId,
      encryptedNationalId,
      fullName,
      iamToken,
      authenticated,
      termsAccepted,
      storageState,
    };
  } finally {
    if (ownsContext) {
      await apiContext.dispose();
    }
  }
}
