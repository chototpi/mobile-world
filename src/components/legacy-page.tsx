"use client";

import { useEffect, useRef, useState } from "react";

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
function installLegacyFetchBridge() {
  const w = window as typeof window & { __payOfPiFetchBridge?: boolean };
  if (w.__payOfPiFetchBridge) return;
  w.__payOfPiFetchBridge = true;

  const originalFetch = window.fetch.bind(window);
  window.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const rawUrl = input instanceof Request ? input.url : String(input);
    let target = rawUrl;

    try {
      const url = new URL(rawUrl, window.location.href);
      const pathname = url.pathname;

      // Shared HTML fragments live inside public/legacy-html.
      if (/^\/?(footer|setting|header)\.html$/i.test(pathname)) {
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
  const root = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");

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
      {error && <div style={{ padding: 20, color: "#b42318" }}>{error}</div>}
    </>
  );
}
