export type PiAuthResult = { username: string; uid: string };
export type StoredPiAuth = PiAuthResult & { accessToken: string };

const API_SIGNIN = 'https://api.onlypi.me/server/payofpi/api/signin';
const AUTH_CACHE_KEY = '__payofpi_auth_verified_at';
const AUTH_CACHE_MS = 5 * 60 * 1000;

// Pi access tokens are stored in localStorage to match the existing Pay Of Pi
// legacy scripts and the Votely-style client token flow.
export function getStoredPiAuth(): StoredPiAuth | null {
  if (typeof window === 'undefined') return null;
  const accessToken = localStorage.getItem('accessToken') || '';
  const username = localStorage.getItem('pi_username') || localStorage.getItem('username') || '';
  const uid = localStorage.getItem('uid') || '';
  if (!accessToken || !username || !uid) return null;
  return { accessToken, username, uid };
}

export function persistPiAuth(auth: StoredPiAuth): PiAuthResult {
  localStorage.setItem('accessToken', auth.accessToken);
  localStorage.setItem('username', auth.username);
  localStorage.setItem('pi_username', auth.username);
  localStorage.setItem('uid', auth.uid);
  localStorage.setItem(AUTH_CACHE_KEY, String(Date.now()));
  return { username: auth.username, uid: auth.uid };
}

export function clearPiAuth(): void {
  if (typeof window === 'undefined') return;
  ['accessToken', 'username', 'pi_username', 'uid', AUTH_CACHE_KEY].forEach((key) => localStorage.removeItem(key));
}

export async function validateStoredPiAuth(force = false): Promise<boolean> {
  const stored = getStoredPiAuth();
  if (!stored) return false;

  const lastVerified = Number(localStorage.getItem(AUTH_CACHE_KEY) || 0);
  if (!force && lastVerified && Date.now() - lastVerified < AUTH_CACHE_MS) return true;

  try {
    const response = await fetch(API_SIGNIN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accessToken: stored.accessToken }),
      cache: 'no-store',
    });
    const result = await response.json().catch(() => ({}));

    if (response.status === 401 || response.status === 403) {
      clearPiAuth();
      return false;
    }
    // Network/server failures must not erase a potentially valid local login.
    if (!response.ok) return true;

    const user = result.user || result;
    const verifiedUid = String(user.uid || stored.uid);
    const verifiedUsername = String(user.username || stored.username);
    if (verifiedUid !== stored.uid) {
      clearPiAuth();
      return false;
    }
    localStorage.setItem('username', verifiedUsername);
    localStorage.setItem('pi_username', verifiedUsername);
    localStorage.setItem('uid', verifiedUid);
    localStorage.setItem(AUTH_CACHE_KEY, String(Date.now()));
    return true;
  } catch (error) {
    console.warn('[Pay Of Pi] Không thể kiểm tra token lúc này; giữ trạng thái local:', error);
    return true;
  }
}

declare global {
  interface Window {
    Pi?: {
      init: (options: { version: string; sandbox: boolean }) => void;
      authenticate: (scopes: string[], onIncompletePaymentFound?: (payment: unknown) => void) => Promise<{
        accessToken: string; user: { username: string; uid: string };
      }>;
    };
  }
}

let sdkPromise: Promise<void> | null = null;
let piInitialized = false;
function loadPiSdk() {
  if (typeof window === 'undefined') return Promise.reject(new Error('Pi SDK chỉ chạy trên trình duyệt'));
  if (window.Pi) return Promise.resolve();
  if (!sdkPromise) sdkPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-pi-sdk]');
    const script = existing ?? document.createElement('script');
    script.src = 'https://sdk.minepi.com/pi-sdk.js';
    script.async = true;
    script.dataset.piSdk = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Không tải được Pi SDK'));
    if (!existing) document.head.appendChild(script);
  });
  return sdkPromise;
}

let piRefreshPromise: Promise<PiAuthResult> | null = null;

export async function signInWithPi(expectedUid?: string): Promise<PiAuthResult> {
  await loadPiSdk();
  if (!window.Pi) throw new Error('Pi SDK chưa sẵn sàng. Vui lòng mở bằng Pi Browser.');
  if (!piInitialized) {
    window.Pi.init({ version: '2.0', sandbox: false });
    piInitialized = true;
  }
  const auth = await window.Pi.authenticate(['username', 'payments'], () => undefined);
  const response = await fetch(API_SIGNIN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accessToken: auth.accessToken }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || result.error || 'Không thể xác thực tài khoản');
  const user = result.user || result;
  const username = String(user.username || auth.user.username || '');
  const uid = String(user.uid || auth.user.uid || '');
  if (!username || !uid || !auth.accessToken) throw new Error('Backend không trả về danh tính Pi hợp lệ');
  if (expectedUid && uid !== expectedUid) {
    clearPiAuth();
    throw new Error('Tài khoản Pi hiện tại không khớp với tài khoản đang sử dụng.');
  }
  return persistPiAuth({ accessToken: auth.accessToken, username, uid });
}

/** One shared Pi SDK re-authentication for concurrent failed API requests. */
export function reauthenticatePi(expectedUid?: string): Promise<PiAuthResult> {
  if (!piRefreshPromise) {
    piRefreshPromise = signInWithPi(expectedUid).finally(() => {
      piRefreshPromise = null;
    });
  }
  return piRefreshPromise;
}

/** Restore an existing login, or silently authenticate when this app first opens in Pi Browser. */
export async function ensurePiAuthOnStartup(): Promise<boolean> {
  const stored = getStoredPiAuth();
  if (stored) {
    const valid = await validateStoredPiAuth();
    if (valid) return true;
  }
  try {
    await reauthenticatePi(stored?.uid);
    return true;
  } catch (error) {
    console.warn('[Pay Of Pi] Pi auto-authentication is not available yet:', error);
    return false;
  }
}

function isPiProtectedApi(input: RequestInfo | URL): boolean {
  try {
    const raw = input instanceof Request ? input.url : String(input);
    const url = new URL(raw, window.location.href);
    const path = url.pathname;
    const isApi = path.includes('/server/payofpi/api/') || path.startsWith('/api/payofpi-proxy/api/');
    if (!isApi) return false;
    // Public price feed: no login needed, and it must never wait for Pi authentication.
    if (/\/pi-price\/?$/i.test(path)) return false;
    if (/\/(?:signin(?:-v2|2)?|verify-user|verify-admin|register|login|change-password|login-otp|confirm-login-otp|cancel-login-otp|deposit-webhook|payos-status)(?:\/|$)/i.test(path)) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Authenticated fetch for legacy API calls. Adds the current token to both Bearer header and
 * JSON body. On the backend's explicit Pi-token-expired response, re-authenticates once and
 * retries the exact request once. Other 401s, 403s, 5xx and network failures are not retried.
 */
export async function fetchWithPiAuth(
  originalFetch: typeof fetch,
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  if (!isPiProtectedApi(input)) return originalFetch(input, init);

  const baseRequest = new Request(input, init);
  const method = baseRequest.method.toUpperCase();
  const canHaveBody = method !== 'GET' && method !== 'HEAD';

  async function buildRequest(accessToken: string): Promise<Request> {
    const request = baseRequest.clone();
    const headers = new Headers(request.headers);
    headers.set('Authorization', `Bearer ${accessToken}`);
    let body: BodyInit | null | undefined;

    if (canHaveBody && request.body) {
      const contentType = headers.get('content-type') || '';
      if (contentType.includes('application/json') || (!contentType && canHaveBody)) {
        const raw = await request.clone().text();
        let payload: unknown = {};
        try { payload = raw ? JSON.parse(raw) : {}; } catch { payload = {}; }
        if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
          (payload as Record<string, unknown>).accessToken = accessToken;
          headers.set('content-type', 'application/json');
          body = JSON.stringify(payload);
        } else {
          body = raw;
        }
      } else if (contentType.includes('application/x-www-form-urlencoded')) {
        const params = new URLSearchParams(await request.clone().text());
        params.set('accessToken', accessToken);
        body = params;
      } else if (contentType.includes('multipart/form-data')) {
        const form = await request.clone().formData();
        form.set('accessToken', accessToken);
        headers.delete('content-type');
        body = form;
      } else {
        body = request.clone().body;
      }
    }

    return new Request(request, canHaveBody && body !== undefined ? { headers, body } : { headers });
  }

  let stored = getStoredPiAuth();
  if (!stored) {
    await reauthenticatePi();
    stored = getStoredPiAuth();
  }
  if (!stored) throw new Error('Không thể tự xác thực tài khoản Pi. Vui lòng mở Pay Of Pi trong Pi Browser.');

  let response = await originalFetch(await buildRequest(stored.accessToken));
  if (response.status !== 401) return response;

  const errorData = await response.clone().json().catch(() => ({} as Record<string, unknown>));
  if (errorData?.code !== 'PI_ACCESS_TOKEN_INVALID' && errorData?.code !== 'PI_ACCESS_TOKEN_REQUIRED') {
    return response;
  }

  await reauthenticatePi(stored.uid);
  const refreshed = getStoredPiAuth();
  if (!refreshed || refreshed.uid !== stored.uid) return response;

  response = await originalFetch(await buildRequest(refreshed.accessToken));
  return response;
}
