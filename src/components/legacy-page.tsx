"use client";

import { useEffect, useRef, useState } from "react";
import FooterNav from "@/components/footer-nav";

type Props = { htmlPath: string };

function assetUrl(raw: string, htmlPath: string) {
  if (!raw) return raw;
  const value = raw.trim();
  if (/^(https?:|data:|blob:|mailto:|tel:|javascript:|#|pi:\/\/)/i.test(value)) return value;

  const suffixIndex = value.search(/[?#]/);
  const clean = suffixIndex >= 0 ? value.slice(0, suffixIndex) : value;
  const suffix = suffixIndex >= 0 ? value.slice(suffixIndex) : "";

  // Paths already rooted in public/ must remain rooted there.
  if (clean.startsWith("/")) {
    if (/^\/(?:image|secure|QR|country|lang|legacy-html|api|styles|stellar-sdk|affiliate|pifind)(\/|$)/i.test(clean)) {
      return clean + suffix;
    }
    if (/\.(png|jpe?g|gif|webp|svg|ico|avif)$/i.test(clean)) {
      return `/image${clean}${suffix}`;
    }
    return clean + suffix;
  }

  const normalized = clean.replace(/\\/g, "/").replace(/^(\.\/)+/, "");

  // The original site stores image assets in public/image. Preserve any
  // subfolders instead of flattening every image to its basename.
  if (/\.(png|jpe?g|gif|webp|svg|ico|avif)$/i.test(normalized)) {
    const imagePath = normalized.replace(/^(\.\.\/)+/, "");
    if (/^image\//i.test(imagePath)) return `/${imagePath}${suffix}`;
    return `/image/${imagePath}${suffix}`;
  }

  // Country-specific pages are served directly from public/country.
  if (normalized.startsWith("country/")) return `/${normalized}${suffix}`;

  // HTML links navigate through the Next.js legacy route handler.
  if (/\.html?$/i.test(normalized) || normalized.endsWith("/")) {
    const dir = htmlPath.includes("/") ? htmlPath.slice(0, htmlPath.lastIndexOf("/") + 1) : "";
    return `/${(dir + normalized).replace(/^(\.\/)+/, "")}${suffix}`;
  }

  return `/${normalized}${suffix}`;
}
const pagesWithFooter = new Set([
  "aaaccount.html", "account-info.html", "account.html", "account1.html", "accountt.html",
  "ad4525.html", "admin-buypi.html", "admin-deposit.html", "admin-electric.html",
  "admin-kyc.html", "admin-other.html", "admin-qrpay.html", "admin-topup.html",
  "admin-water.html", "admin-withdraw.html", "affiliate/commission.html", "affiliate/inviter.html",
  "airline.html", "app-tos.html", "appdangky.html", "applogin.html", "assets.html", "assetsb.html",
  "buypi.html", "buypiq.html", "changepass.html", "claimpi.html", "connect.html", "d-w.html",
  "deposit.html", "depositpi.html", "depositpi1.html", "depositq.html", "donate.html", "donatee.html",
  "donateee.html", "donategoc.html", "earnpi.html", "electric.html", "internet.html", "inviter.html",
  "me.html", "notify.html", "partner.html", "payofpi.html", "pifind/explorer.html", "pifind/largest.html",
  "pifind/pifind.html", "pifind/unlock.html", "piswap.html", "popup-buypi.html", "qrpay.html",
  "qrpay1.html", "qrpay2.html", "qrpay314.html", "qrpay_cu.html", "rutpi.html", "sendpi.html",
  "sendpii.html", "sendpi_cu.html", "shopping.html", "support.html", "television.html", "topup.html",
  "topupi.html", "train.html", "ungho.html", "updateinfo.html", "verify-user.html", "verify-user1.html",
  "w-deposit.html", "w-security.html", "water.html", "withdrawpi.html",
]);

function installLegacyFetchBridge(): Promise<void> {
  const w = window as typeof window & {
    __payOfPiFetchBridge?: boolean;
    __payOfPiSessionReady?: boolean;
    __payOfPiSessionBootstrap?: Promise<void>;
    PayOfPiAuth?: {
      getSession: () => Promise<unknown>;
      logout: () => Promise<void>;
    };
  };

  if (w.__payOfPiFetchBridge) {
    return w.__payOfPiSessionBootstrap || Promise.resolve();
  }
  w.__payOfPiFetchBridge = true;

  // Compatibility for legacy scripts: they may still ask for an accessToken
  // from localStorage. Return a non-secret marker only while an HttpOnly
  // server session exists. The backend replaces this marker with its
  // decrypted server-side token before legacy handlers run.
  const storageProto = Storage.prototype;
  const nativeGetItem = storageProto.getItem;
  const nativeSetItem = storageProto.setItem;
  const nativeRemoveItem = storageProto.removeItem;

  w.__payOfPiSessionReady = Boolean(
    nativeGetItem.call(window.localStorage, "uid") &&
    nativeGetItem.call(window.localStorage, "username")
  );
  // Remove any access token left by the previous localStorage-based login.
  nativeRemoveItem.call(window.localStorage, "accessToken");

  storageProto.getItem = function (key: string) {
    if (this === window.localStorage && key === "accessToken") {
      return w.__payOfPiSessionReady ? "PAYOFPI_HTTPONLY_SESSION" : null;
    }
    return nativeGetItem.call(this, key);
  };
  storageProto.setItem = function (key: string, value: string) {
    if (this === window.localStorage && key === "accessToken") {
      // Never persist the Pi access token in browser storage.
      return;
    }
    return nativeSetItem.call(this, key, value);
  };
  storageProto.removeItem = function (key: string) {
    if (this === window.localStorage && key === "accessToken") {
      return nativeRemoveItem.call(this, key);
    }
    return nativeRemoveItem.call(this, key);
  };

  const originalFetch = window.fetch.bind(window);
  window.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const rawUrl = input instanceof Request ? input.url : String(input);
    let target = rawUrl;

    try {
      const url = new URL(rawUrl, window.location.href);
      const pathname = url.pathname;

      // The old footer fragment is replaced by the shared React FooterNav.
      if (/^\/?footer\.html$/i.test(pathname)) {
        return new Response("", { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
      }

      // Other shared HTML fragments remain temporarily supported.
      if (/^\/?(setting|header)\.html$/i.test(pathname)) {
        url.pathname = `/legacy-html/${pathname.split("/").pop()}`;
        target = url.toString();
      } else if (!pathname.startsWith("/legacy-html/") &&
                 !pathname.startsWith("/country/") &&
                 /\.html?$/i.test(pathname) &&
                 !/^https?:\/\//i.test(rawUrl)) {
        url.pathname = `/legacy-html${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
        target = url.toString();
      }
    } catch {
      // Leave non-URL fetch inputs unchanged.
    }

    const requestUrl = new URL(target, window.location.href);
    const isPayOfPiApi = (
      requestUrl.hostname === "api.onlypi.me" &&
      requestUrl.pathname.startsWith("/server/payofpi/")
    ) || (
      requestUrl.origin === window.location.origin &&
      requestUrl.pathname.startsWith("/api/payofpi-proxy/")
    );
    let requestInit = init;

    if (isPayOfPiApi) {
      // Route API traffic through the Next.js origin. This makes the
      // HttpOnly cookie first-party and avoids browser third-party-cookie
      // restrictions between payofpi.click and api.onlypi.me.
      if (requestUrl.hostname === "api.onlypi.me") {
        target = `${window.location.origin}/api/payofpi-proxy${requestUrl.pathname.replace(/^\/server\/payofpi/, "")}${requestUrl.search}`;
      }
      const headers = new Headers(
        init?.headers || (input instanceof Request ? input.headers : undefined)
      );
      headers.set("X-PayOfPi-Request", "1");
      requestInit = {
        ...init,
        headers,
        credentials: "same-origin",
      };
    }

    const response = await originalFetch(target, requestInit);

    if (isPayOfPiApi && /\/api\/signin(?:-v2)?$/.test(requestUrl.pathname) && response.ok) {
      w.__payOfPiSessionReady = true;
    }

    if (isPayOfPiApi && requestUrl.pathname.endsWith("/api/logout") && response.ok) {
      w.__payOfPiSessionReady = false;
    }

    const isLegacyFragment = /\/legacy-html\/(?:footer|setting|header)\.html(?:\?|$)/i.test(target);
    if (!response.ok || !isLegacyFragment) return response;

    const html = await response.text();
    const normalized = html
      .replace(/((?:src|poster)\s*=\s*["'])\/?(?!image\/|secure\/|QR\/|country\/|lang\/|legacy-html\/)([^"'?#]+\.(?:png|jpe?g|gif|webp|svg|ico|avif))(["'])/gi, (_match, before, path, after) => `${before}/image/${String(path).replace(/^(?:\.\.\/)+/, "")}${after}`)
      .replace(/url\(\s*["']?\/?(?!image\/|secure\/|QR\/|country\/|lang\/|legacy-html\/)([^)'"]+\.(?:png|jpe?g|gif|webp|svg|ico|avif))["']?\s*\)/gi, (_match, path) => `url(/image/${String(path).replace(/^(?:\.\.\/)+/, "")})`);
    return new Response(normalized, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  }) as typeof window.fetch;

  w.PayOfPiAuth = {
    getSession: async () => {
      const response = await originalFetch(
        "/api/payofpi-proxy/api/session",
        { credentials: "include", cache: "no-store", headers: { "X-PayOfPi-Request": "1" } }
      );
      const data = await response.json().catch(() => ({}));
      if (response.ok && data?.success && data?.user?.uid && data?.user?.username) {
        w.__payOfPiSessionReady = true;
        nativeSetItem.call(window.localStorage, "uid", String(data.user.uid));
        nativeSetItem.call(window.localStorage, "username", String(data.user.username));
        return data.user;
      }
      w.__payOfPiSessionReady = false;
      nativeRemoveItem.call(window.localStorage, "accessToken");
      nativeRemoveItem.call(window.localStorage, "uid");
      nativeRemoveItem.call(window.localStorage, "username");
      return null;
    },
    logout: async () => {
      await originalFetch("/api/payofpi-proxy/api/logout", {
        method: "POST",
        credentials: "include",
        headers: { "X-PayOfPi-Request": "1", "Content-Type": "application/json" },
      });
      w.__payOfPiSessionReady = false;
      nativeRemoveItem.call(window.localStorage, "accessToken");
      nativeRemoveItem.call(window.localStorage, "uid");
      nativeRemoveItem.call(window.localStorage, "username");
      sessionStorage.clear();
    },
  };

  // Verify the cookie before executing legacy page scripts. This avoids
  // treating stale localStorage identity values as an authenticated user.
  w.__payOfPiSessionBootstrap = w.PayOfPiAuth.getSession().then(() => undefined).catch((error) => {
    console.warn("Pay Of Pi session check failed:", error);
  });

  return w.__payOfPiSessionBootstrap;
}

export default function LegacyPage({ htmlPath }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const addedNodes: (Element | HTMLElement)[] = [];

    const run = async () => {
      try {
        await installLegacyFetchBridge();

        const response = await fetch(`/legacy-html/${htmlPath}`, { cache: "no-store" });
        if (!response.ok) throw new Error(`Không tải được trang nguồn (${response.status}): ${htmlPath}`);

        const source = await response.text();
        const doc = new DOMParser().parseFromString(source, "text/html");
        if (cancelled || !root.current) return;

        document.title = doc.title || "Pay Of Pi";
        for (const attr of Array.from(doc.body.attributes)) {
          if (attr.name === "style") root.current.setAttribute("style", attr.value);
        }

        root.current.innerHTML = doc.body.innerHTML;

        root.current.querySelectorAll<HTMLElement>("[src],[href],[poster]").forEach((el) => {
          for (const attr of ["src", "href", "poster"]) {
            const value = el.getAttribute(attr);
            if (value) el.setAttribute(attr, assetUrl(value, htmlPath));
          }
        });

        for (const node of Array.from(doc.head.querySelectorAll('link[rel="stylesheet"],style'))) {
          const clone = node.cloneNode(true) as HTMLElement;
          if (clone instanceof HTMLLinkElement) {
            clone.href = assetUrl(clone.getAttribute("href") || "", htmlPath);
          }
          document.head.appendChild(clone);
          addedNodes.push(clone);
        }

        const scripts = [
          ...Array.from(doc.head.querySelectorAll("script")),
          ...Array.from(doc.body.querySelectorAll("script")),
        ];

        for (const oldScript of scripts) {
          if (cancelled) return;
          const script = document.createElement("script");
          for (const attr of Array.from(oldScript.attributes)) {
            if (attr.name === "src") script.src = assetUrl(attr.value, htmlPath);
            else script.setAttribute(attr.name, attr.value);
          }

          if (oldScript.src) {
            script.async = false;
            await new Promise<void>((resolve) => {
              script.onload = () => resolve();
              script.onerror = () => resolve();
              document.body.appendChild(script);
              addedNodes.push(script);
            });
          } else {
            script.text = oldScript.textContent || "";
            document.body.appendChild(script);
            addedNodes.push(script);
          }
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Không thể tải trang");
      }
    };

    void run();
    return () => {
      cancelled = true;
      addedNodes.forEach((node) => node.remove());
      if (root.current) root.current.innerHTML = "";
    };
  }, [htmlPath]);

  return (
    <>
      <div id="legacy-root" ref={root} />
      {pagesWithFooter.has(htmlPath) && <FooterNav />}
      {error && <div style={{ padding: 20, color: "#b42318" }}>{error}</div>}
    </>
  );
}
