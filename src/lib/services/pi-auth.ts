export type PiAuthResult = { username: string; uid: string };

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
  const response = await fetch('https://api.onlypi.me/server/payofpi/api/signin', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accessToken: auth.accessToken }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || result.error || 'Không thể xác thực tài khoản');
  // Chỉ lưu định danh cần thiết cho các API hiện hữu; không lưu access token ở localStorage.
  localStorage.setItem('username', auth.user.username);
  localStorage.setItem('uid', auth.user.uid);
  return { username: auth.user.username, uid: auth.user.uid };
}
