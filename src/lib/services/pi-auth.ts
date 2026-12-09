export type PiAuthResult = { username: string; uid: string };

type PiSessionResponse = {
  success?: boolean;
  authenticated?: boolean;
  user?: { username?: string; uid?: string };
  error?: string;
  message?: string;
};

declare global {
  interface Window {
    Pi?: {
      init: (options: { version: string; sandbox: boolean }) => void;
      authenticate: (
        scopes: string[],
        onIncompletePaymentFound?: (payment: unknown) => void
      ) => Promise<{
        accessToken: string;
        user: { username: string; uid: string };
      }>;
    };
  }
}

const API_BASE = "/api/payofpi-proxy/api";
let sdkPromise: Promise<void> | null = null;
let signInPromise: Promise<PiAuthResult> | null = null;

function loadPiSdk(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Pi SDK chỉ chạy trên trình duyệt"));
  }
  if (window.Pi) return Promise.resolve();

  if (!sdkPromise) {
    sdkPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>("script[data-pi-sdk]");
      const script = existing ?? document.createElement("script");
      script.src = "https://sdk.minepi.com/pi-sdk.js";
      script.async = true;
      script.dataset.piSdk = "true";
      script.onload = () => resolve();
      script.onerror = () => {
        sdkPromise = null;
        reject(new Error("Không tải được Pi SDK"));
      };
      if (!existing) document.head.appendChild(script);
    });
  }
  return sdkPromise;
}

function saveVerifiedIdentity(user: { username?: string; uid?: string }): PiAuthResult {
  if (!user.username || !user.uid) {
    throw new Error("Backend không trả về thông tin tài khoản Pi hợp lệ");
  }
  // Chỉ lưu thông tin hiển thị/định danh. Không lưu accessToken.
  localStorage.setItem("username", user.username);
  localStorage.setItem("uid", String(user.uid));
  return { username: user.username, uid: String(user.uid) };
}

export async function getPiSession(): Promise<PiAuthResult | null> {
  if (typeof window === "undefined") return null;

  const response = await fetch(`${API_BASE}/session`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (response.status === 401) {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("username");
    localStorage.removeItem("uid");
    return null;
  }

  const data = (await response.json().catch(() => ({}))) as PiSessionResponse;
  if (!response.ok || data.success !== true || !data.user) {
    throw new Error(data.message || data.error || "Không thể kiểm tra phiên đăng nhập");
  }
  return saveVerifiedIdentity(data.user);
}

export async function signInWithPi(): Promise<PiAuthResult> {
  if (signInPromise) return signInPromise;

  signInPromise = (async () => {
    await loadPiSdk();
    if (!window.Pi) {
      throw new Error("Pi SDK chưa sẵn sàng. Vui lòng mở bằng Pi Browser.");
    }

    window.Pi.init({ version: "2.0", sandbox: false });
    const auth = await window.Pi.authenticate(["username", "payments"], () => undefined);
    if (!auth?.accessToken) throw new Error("Pi không trả về accessToken");

    const response = await fetch(`${API_BASE}/signin`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-PayOfPi-Request": "1",
      },
      body: JSON.stringify({ accessToken: auth.accessToken }),
    });

    const data = (await response.json().catch(() => ({}))) as PiSessionResponse;
    if (!response.ok || data.success !== true || !data.user) {
      throw new Error(data.message || data.error || "Không thể xác thực tài khoản Pi");
    }

    return saveVerifiedIdentity(data.user);
  })();

  try {
    return await signInPromise;
  } finally {
    signInPromise = null;
  }
}

export async function signOutFromPayOfPi(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    await fetch(`${API_BASE}/logout`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "X-PayOfPi-Request": "1",
      },
    });
  } finally {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("username");
    localStorage.removeItem("uid");
    sessionStorage.clear();
  }
}
