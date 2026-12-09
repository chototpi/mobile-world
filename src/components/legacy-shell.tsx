'use client';

/**
 * Runtime shell for the pages converted from the old static HTML site.
 *
 * Each converted page renders its markup as JSX; the business logic that still lives in
 * `public/secure/*.js` (Pi SDK, QR Pay, deposit/withdraw, admin ...) is loaded here, in the
 * original order, after the markup is mounted. Replace a page's SCRIPTS with native React
 * code one flow at a time.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type SyntheticEvent } from 'react';
import FooterNav from '@/components/footer-nav';

type ScriptSpec = string | { src: string; type?: string };

type Props = {
  /** Page-scoped CSS (the old <style> blocks). Mounted/unmounted together with the page. */
  styles?: string;
  /** Extra stylesheets (old <link rel="stylesheet">). */
  stylesheets?: string[];
  /** Classic scripts, executed sequentially in this order once the markup is mounted. */
  scripts?: ScriptSpec[];
  /** Render the shared bottom navigation. */
  footer?: boolean;
  /** Attributes the old page had on <body>. */
  bodyStyle?: CSSProperties;
  bodyClassName?: string;
  children?: ReactNode;
};

declare global {
  interface Window {
    __legacyScriptsStarted?: boolean;
  }
}

const IDENT = /^[A-Za-z_$][\w$]*$/;

/**
 * Calls a global function the way an inline `onclick="fn(args)"` attribute did.
 * Indirect eval resolves both `function fn(){}` and top-level `const fn = ...` declarations.
 */
export function legacyCall(name: string, ...args: unknown[]) {
  if (!IDENT.test(name)) return undefined;
  let fn: unknown;
  try {
    fn = (0, eval)(name);
  } catch {
    fn = undefined;
  }
  if (typeof fn !== 'function') {
    console.error(`[legacy] ${name} is not defined (script not loaded yet?)`);
    return undefined;
  }
  return (fn as (...a: unknown[]) => unknown)(...args);
}

/** Runs a free-form inline handler (`this` = element, `event` = event, `return false` cancels). */
export function legacyEval(code: string) {
  return (event: SyntheticEvent) => {
    const run = (0, eval)(`(function (event) {\n${code}\n})`) as (this: unknown, e: unknown) => unknown;
    const result = run.call(event.currentTarget, event);
    if (result === false) event.preventDefault();
  };
}

/**
 * The legacy scripts were written for a document that is still parsing. They are injected after the
 * page is already loaded, so listeners for DOMContentLoaded / load (and window.onload) are run on
 * the next tick instead of never firing.
 */
function installLoadEventShim() {
  const docAdd = document.addEventListener;
  const winAdd = window.addEventListener;
  const onloadDescriptor = Object.getOwnPropertyDescriptor(window, 'onload');

  const fire = (target: EventTarget, type: string, listener: EventListenerOrEventListenerObject) => {
    window.setTimeout(() => {
      try {
        const event = new Event(type);
        if (typeof listener === 'function') listener.call(target, event);
        else listener.handleEvent(event);
      } catch (error) {
        console.error(error);
      }
    }, 0);
  };
  const wrap = (target: EventTarget, original: typeof document.addEventListener) =>
    function (this: unknown, type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions) {
      if ((type === 'DOMContentLoaded' || type === 'load') && listener) {
        fire(target, type, listener);
        return;
      }
      return original.call(this, type, listener as EventListenerOrEventListenerObject, options);
    };

  document.addEventListener = wrap(document, docAdd) as typeof document.addEventListener;
  window.addEventListener = wrap(window, winAdd) as typeof window.addEventListener;
  Object.defineProperty(window, 'onload', {
    configurable: true,
    get: () => null,
    set: (fn: unknown) => {
      if (typeof fn === 'function') fire(window, 'load', fn as EventListener);
    },
  });

  return () => {
    document.addEventListener = docAdd;
    window.addEventListener = winAdd;
    if (onloadDescriptor) Object.defineProperty(window, 'onload', onloadDescriptor);
    else delete (window as { onload?: unknown }).onload;
  };
}

function loadScript(spec: ScriptSpec, added: HTMLScriptElement[]) {
  const { src, type } = typeof spec === 'string' ? { src: spec, type: undefined } : spec;
  return new Promise<void>((resolve) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = false;
    if (type) script.type = type;
    script.onload = () => resolve();
    script.onerror = () => {
      console.error(`[legacy] could not load ${src}`);
      resolve();
    };
    document.body.appendChild(script);
    added.push(script);
  });
}


declare global {
  interface Window {
    __payOfPiFetchBridge?: boolean;
    __payOfPiSessionReady?: boolean;
    __payOfPiSessionBootstrap?: Promise<void>;
    PayOfPiAuth?: {
      getSession: () => Promise<unknown>;
      logout: () => Promise<void>;
    };
  }
}

async function installPayOfPiSessionBridge() {
  const w = window;
  if (!w.__payOfPiFetchBridge) {
    w.__payOfPiFetchBridge = true;
    const storageProto = Storage.prototype;
    const nativeGetItem = storageProto.getItem;
    const nativeSetItem = storageProto.setItem;
    const nativeRemoveItem = storageProto.removeItem;

    w.__payOfPiSessionReady = Boolean(
      nativeGetItem.call(localStorage, "uid") &&
      nativeGetItem.call(localStorage, "username")
    );
    nativeRemoveItem.call(localStorage, "accessToken");

    storageProto.getItem = function (key: string) {
      if (this === localStorage && key === "accessToken") {
        return w.__payOfPiSessionReady ? "PAYOFPI_HTTPONLY_SESSION" : null;
      }
      return nativeGetItem.call(this, key);
    };
    storageProto.setItem = function (key: string, value: string) {
      if (this === localStorage && key === "accessToken") return;
      return nativeSetItem.call(this, key, value);
    };
    storageProto.removeItem = function (key: string) {
      if (this === localStorage && key === "accessToken") {
        return nativeRemoveItem.call(this, key);
      }
      return nativeRemoveItem.call(this, key);
    };

    const originalFetch = window.fetch.bind(window);
    window.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const rawUrl = input instanceof Request ? input.url : String(input);
      let target = rawUrl;
      let isPayOfPiApi = false;
      try {
        const url = new URL(rawUrl, window.location.href);
        isPayOfPiApi = (
          url.hostname === "api.onlypi.me" &&
          url.pathname.startsWith("/server/payofpi/")
        ) || (
          url.origin === window.location.origin &&
          url.pathname.startsWith("/api/payofpi-proxy/")
        );
        if (isPayOfPiApi && url.hostname === "api.onlypi.me") {
          target = `${window.location.origin}/api/payofpi-proxy${url.pathname.replace(/^\/server\/payofpi/, "")}${url.search}`;
        }
      } catch {
        // Keep non-URL fetch inputs unchanged.
      }

      let requestInit = init;
      if (isPayOfPiApi) {
        const headers = new Headers(
          init?.headers || (input instanceof Request ? input.headers : undefined)
        );
        headers.set("X-PayOfPi-Request", "1");
        requestInit = { ...init, headers, credentials: "same-origin" };
      }

      const response = await originalFetch(target, requestInit);
      if (isPayOfPiApi && /\/api\/signin(?:-v2)?$/.test(new URL(rawUrl, window.location.href).pathname) && response.ok) {
        w.__payOfPiSessionReady = true;
      }
      if (isPayOfPiApi && new URL(rawUrl, window.location.href).pathname.endsWith("/api/logout") && response.ok) {
        w.__payOfPiSessionReady = false;
      }
      return response;
    }) as typeof window.fetch;

    w.PayOfPiAuth = {
      getSession: async () => {
        const response = await originalFetch("/api/payofpi-proxy/api/session", {
          credentials: "same-origin",
          cache: "no-store",
          headers: { "X-PayOfPi-Request": "1" },
        });
        const data = await response.json().catch(() => ({}));
        if (response.ok && data?.success && data?.user?.uid && data?.user?.username) {
          w.__payOfPiSessionReady = true;
          nativeSetItem.call(localStorage, "uid", String(data.user.uid));
          nativeSetItem.call(localStorage, "username", String(data.user.username));
          return data.user;
        }
        w.__payOfPiSessionReady = false;
        nativeRemoveItem.call(localStorage, "accessToken");
        nativeRemoveItem.call(localStorage, "uid");
        nativeRemoveItem.call(localStorage, "username");
        return null;
      },
      logout: async () => {
        await originalFetch("/api/payofpi-proxy/api/logout", {
          method: "POST",
          credentials: "same-origin",
          headers: { "X-PayOfPi-Request": "1" },
        });
        w.__payOfPiSessionReady = false;
        nativeRemoveItem.call(localStorage, "accessToken");
        nativeRemoveItem.call(localStorage, "uid");
        nativeRemoveItem.call(localStorage, "username");
        sessionStorage.clear();
      },
    };

    w.__payOfPiSessionBootstrap = w.PayOfPiAuth.getSession()
      .then(() => undefined)
      .catch((error) => console.warn("Pay Of Pi session check failed:", error));
  }

  await (w.__payOfPiSessionBootstrap || Promise.resolve());
}

export default function LegacyShell({ styles, stylesheets, scripts = [], footer, bodyStyle, bodyClassName, children }: Props) {
  const started = useRef(false);
  const [labels, setLabels] = useState<Record<string, string> | undefined>();

  // Old scripts declare global `const`/`let` bindings, which cannot be declared twice in one document.
  // The first scripted page runs in place; any later one in the same document is loaded fresh instead.
  useEffect(() => {
    if (started.current || scripts.length === 0) return;
    started.current = true;
    if (window.__legacyScriptsStarted) {
      window.location.reload();
      return;
    }
    window.__legacyScriptsStarted = true;

    let cancelled = false;
    const added: HTMLScriptElement[] = [];
    const restoreEvents = installLoadEventShim();
    const seen = new Set<string>();

    void (async () => {
      await installPayOfPiSessionBridge();
      for (const spec of scripts) {
        if (cancelled) break;
        const src = typeof spec === 'string' ? spec : spec.src;
        if (seen.has(src)) continue; // same file listed twice
        seen.add(src);
        await loadScript(spec, added);
      }
      window.setTimeout(restoreEvents, 50);
    })();

    return () => {
      cancelled = true;
      added.forEach((node) => node.remove());
      restoreEvents();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Attributes the old page had on <body>.
  useEffect(() => {
    const body = document.body;
    const classes = (bodyClassName || '').split(/\s+/).filter(Boolean);
    const previousStyle = body.getAttribute('style');
    classes.forEach((name) => body.classList.add(name));
    if (bodyStyle) Object.assign(body.style, bodyStyle);
    return () => {
      classes.forEach((name) => body.classList.remove(name));
      if (previousStyle === null) body.removeAttribute('style');
      else body.setAttribute('style', previousStyle);
    };
  }, [bodyClassName, bodyStyle]);

  // Translated labels for the shared footer.
  useEffect(() => {
    if (!footer) return;
    const lang = localStorage.getItem('lang') || 'vi';
    if (lang === 'vi') return;
    fetch(`/lang/${lang}.json`)
      .then((response) => response.json())
      .then((dictionary: Record<string, string>) => setLabels(dictionary))
      .catch(() => undefined);
  }, [footer]);

  return (
    <>
      {styles ? <style dangerouslySetInnerHTML={{ __html: styles }} /> : null}
      {stylesheets?.map((href) => <link key={href} rel="stylesheet" href={href} />)}
      {children}
      {footer ? (
        <FooterNav
          labels={labels ? { home: labels.footer_home, assets: labels.footer_asset, chat: labels.footer_speech, account: labels.footer_account } : undefined}
        />
      ) : null}
    </>
  );
}
