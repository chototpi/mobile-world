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

export async function signInWithPi(): Promise<PiAuthResult> {
  await loadPiSdk();
  if (!window.Pi) throw new Error('Pi SDK chưa sẵn sàng. Vui lòng mở bằng Pi Browser.');
  window.Pi.init({ version: '2.0', sandbox: false });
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
  return persistPiAuth({ accessToken: auth.accessToken, username, uid });
}
