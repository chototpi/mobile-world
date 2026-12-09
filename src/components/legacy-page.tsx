"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import legacyRoutes from "@/lib/legacy-routes.json";
import FooterNav from "@/components/footer-nav";
import { fetchWithPiAuth } from "@/lib/services/pi-auth";

type Props = { htmlPath: string };

type LegacyRouteEntry = { source: string; route: string };
const knownAppRoutes = new Set((legacyRoutes as LegacyRouteEntry[]).map((entry) => entry.route));

function getClientNavigationUrl(anchor: HTMLAnchorElement): string | null {
  if (anchor.target && anchor.target !== "_self") return null;
  if (anchor.hasAttribute("download")) return null;

  const rawHref = anchor.getAttribute("href") || "";
  if (!rawHref || rawHref.startsWith("#") || /^(mailto:|tel:|javascript:|pi:)/i.test(rawHref)) return null;

  let url: URL;
  try {
    url = new URL(anchor.href, window.location.href);
  } catch {
    return null;
  }
  if (url.origin !== window.location.origin) return null;

  let pathname = url.pathname;
  if (/\/(?:index)\.html?$/i.test(pathname)) pathname = "/";
  else pathname = pathname.replace(/\.html?$/i, "");
  if (pathname !== "/") pathname = pathname.replace(/\/$/, "");

  // Only intercept URLs handled by this Next.js app. Static files and API URLs
  // keep their normal browser behavior.
  if (pathname.startsWith("/api/") || pathname.startsWith("/image/") ||
      pathname.startsWith("/secure/") || pathname.startsWith("/country/") ||
      pathname.startsWith("/legacy-html/")) return null;
  if (pathname !== "/" && !knownAppRoutes.has(pathname)) return null;

  return `${pathname}${url.search}${url.hash}`;
}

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

function installLegacyFetchBridge() {
  const w = window as typeof window & { __payOfPiFetchBridge?: boolean };
  if (w.__payOfPiFetchBridge) return;
  w.__payOfPiFetchBridge = true;

  const originalFetch = window.fetch.bind(window);
  window.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const rawUrl = input instanceof Request ? input.url : String(input);
    const authUrl = (() => { try { return new URL(rawUrl, window.location.href).pathname; } catch { return ""; } })();
    if (authUrl.includes("/server/payofpi/api/") || authUrl.startsWith("/api/payofpi-proxy/api/")) {
      return fetchWithPiAuth(originalFetch, input, init);
    }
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

    const response = await originalFetch(target, init);
    const isLegacyFragment = /\/legacy-html\/(?:footer|setting|header)\.html(?:\?|$)/i.test(target);
    if (!response.ok || !isLegacyFragment) return response;

    const html = await response.text();
    // Fragment HTML is inserted with innerHTML, so normalize its image paths
    // before insertion (relative paths otherwise resolve against the app route).
    const normalized = html
      .replace(/((?:src|poster)\s*=\s*["'])\/?(?!image\/|secure\/|QR\/|country\/|lang\/|legacy-html\/)([^"'?#]+\.(?:png|jpe?g|gif|webp|svg|ico|avif))(["'])/gi, (_match, before, path, after) => `${before}/image/${String(path).replace(/^(?:\.\.\/)+/, "")}${after}`)
      .replace(/url\(\s*["']?\/?(?!image\/|secure\/|QR\/|country\/|lang\/|legacy-html\/)([^)'"]+\.(?:png|jpe?g|gif|webp|svg|ico|avif))["']?\s*\)/gi, (_match, path) => `url(/image/${String(path).replace(/^(?:\.\.\/)+/, "")})`);
    return new Response(normalized, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  }) as typeof window.fetch;
}

export default function LegacyPage({ htmlPath }: Props) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const container = root.current;
    if (!container) return;

    const handleInternalNavigation = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement) || !container.contains(anchor)) return;

      const nextUrl = getClientNavigationUrl(anchor);
      if (!nextUrl) return;
      event.preventDefault();
      router.push(nextUrl);
    };

    container.addEventListener("click", handleInternalNavigation);
    return () => container.removeEventListener("click", handleInternalNavigation);
  }, [router, htmlPath]);

  useEffect(() => {
    let cancelled = false;
    const addedNodes: (Element | HTMLElement)[] = [];

    const run = async () => {
      try {
        installLegacyFetchBridge();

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
