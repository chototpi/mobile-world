'use client';

/**
 * Runtime shell for the pages converted from the old static HTML site.
 *
 * Each converted page renders its markup as JSX; the business logic that still lives in
 * `public/secure/*.js` (Pi SDK, QR Pay, deposit/withdraw, admin ...) is loaded here, in the
 * original order, after the markup is mounted. Replace a page's SCRIPTS with native React
 * code one flow at a time.
 */
import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode, type SyntheticEvent } from 'react';
import { paintCachedPiPrice } from '@/lib/services/pi-price-cache';

type ScriptSpec = string | { src: string; type?: string };

type Props = {
  /** Page-scoped CSS (the old <style> blocks). Mounted/unmounted together with the page. */
  styles?: string;
  /** Extra stylesheets (old <link rel="stylesheet">). */
  stylesheets?: string[];
  /** Classic scripts, executed sequentially in this order once the markup is mounted. */
  scripts?: ScriptSpec[];
  /** Attributes the old page had on <body>. */
  bodyStyle?: CSSProperties;
  bodyClassName?: string;
  children?: ReactNode;
};

declare global {
  interface Window {
    /** Client-side navigation for legacy scripts / inline handlers (registered by AppChrome). */
    __legacyGo?: (url: string, replace?: boolean) => void;
  }
}

/** Until AppChrome registers the router, fall back to a normal navigation. */
if (typeof window !== 'undefined' && !window.__legacyGo) {
  window.__legacyGo = (url, replace) => (replace ? window.location.replace(url) : window.location.assign(url));
}

const NON_APP_PREFIX = /^\/(?:api|image|secure|country|lang|signin|QR|styles|stellar-sdk|legacy-html|_next)(?:\/|$)/i;

/**
 * Maps a URL (`/me`, `me.html`, `../assets.html?x=1` ...) to an in-app route, or returns null when
 * it must stay a normal browser navigation (other origin, static file, pi:// deep link ...).
 */
export function resolveInternalUrl(raw: unknown): string | null {
  const value = String(raw ?? '').trim();
  if (!value || /^(?:mailto:|tel:|javascript:|pi:|blob:|data:)/i.test(value)) return null;
  let url: URL;
  try {
    url = new URL(value, window.location.href);
  } catch {
    return null;
  }
  if (url.origin !== window.location.origin) return null;

  let pathname = url.pathname;
  if (/\/index\.html?$/i.test(pathname)) pathname = pathname.replace(/\/index\.html?$/i, '') || '/';
  else pathname = pathname.replace(/\.html?$/i, '');
  if (pathname.length > 1) pathname = pathname.replace(/\/$/, '');
  if (NON_APP_PREFIX.test(pathname) || /\.[a-z0-9]+$/i.test(pathname)) return null;
  return `${pathname}${url.search}${url.hash}`;
}

const IDENT = /^[A-Za-z_$][\w$]*$/;

/**
 * Calls a global function the way an inline `onclick="fn(args)"` attribute did.
 * Indirect eval resolves both `function fn(){}` and top-level `var fn = ...` declarations.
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

/* ---------------------------------------------------------------------------------------------
 * Running the old scripts inside a client-side navigation.
 *
 * The legacy scripts were written for one document per page. To run them page after page without a
 * full reload (`window.location.reload()` used to be the workaround) each script is:
 *   1. fetched once and cached in memory;
 *   2. rewritten so top-level `const` / `let` become `var` (a second page may declare the same
 *      names again) and `location.href = x` / `location.replace(x)` go through client-side routing;
 *   3. executed as a classic inline script tagged with a `legacy-script:` sourceURL.
 * Listeners and timers that such a script registers are tracked (by that sourceURL in the call
 * stack) and removed when the page unmounts, so nothing from the previous page keeps running.
 * ------------------------------------------------------------------------------------------- */
const SCRIPT_TAG = 'legacy-script:';
const sourceCache = new Map<string, Promise<string>>();
const externalLoaded = new Map<string, Promise<void>>();

function transformLegacySource(code: string, src: string) {
  const body = code
    // top-level `const` / `let` (column 0) -> `var`, so the next page can declare them again
    .replace(/^(?:const|let)(?=\s)/gm, 'var')
    // inline handlers inside HTML strings: onclick="window.location.href='x.html'"
    .replace(/(\bon[a-z]+\s*=\s*["'])(?:window\.)?location\.href\s*=\s*('[^']*'|"[^"]*")/g, (_m, attr: string, value: string) => `${attr}__legacyGo(${value})`)
    // `location.href = x` -> client-side navigation (comparison operators and unbalanced quotes are left alone)
    .replace(/(?<![\w$.])(?:window\.)?location\.href\s*=(?!=)\s*([^;\n]+?)\s*(?=;|\n|$)/g, (match, value: string) =>
      (value.split("'").length % 2 === 0 || value.split('"').length % 2 === 0) ? match : `__legacyGo(${value})`)
    .replace(/(?<![\w$.])(?:window\.)?location\.replace\(\s*([^()\n]+?)\s*\)/g, (_m, value: string) => `__legacyGo(${value}, true)`);
  return `${body}\n//# sourceURL=${SCRIPT_TAG}${src.split('?')[0]}`;
}

function fetchSource(src: string) {
  let cached = sourceCache.get(src);
  if (!cached) {
    cached = fetch(src).then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.text();
    });
    cached.catch(() => sourceCache.delete(src));
    sourceCache.set(src, cached);
  }
  return cached;
}

function loadExternalOnce(spec: { src: string; type?: string }) {
  let pending = externalLoaded.get(spec.src);
  if (!pending) {
    pending = new Promise<void>((resolve) => {
      const script = document.createElement('script');
      script.src = spec.src;
      script.async = false;
      if (spec.type) script.type = spec.type;
      script.onload = () => resolve();
      script.onerror = () => {
        externalLoaded.delete(spec.src);
        console.error(`[legacy] could not load ${spec.src}`);
        resolve();
      };
      document.body.appendChild(script);
    });
    externalLoaded.set(spec.src, pending);
  }
  return pending;
}

async function runLegacyScript(spec: ScriptSpec, added: HTMLScriptElement[]) {
  const { src, type } = typeof spec === 'string' ? { src: spec, type: undefined } : spec;
  const isAppScript = src.startsWith('/secure/') && type !== 'module';
  if (!isAppScript) {
    // Libraries (Pi SDK, Stellar SDK ...) are loaded once for the whole session.
    await loadExternalOnce({ src, type });
    return;
  }
  try {
    const code = await fetchSource(src);
    const script = document.createElement('script');
    script.text = transformLegacySource(code, src);
    document.body.appendChild(script);
    added.push(script);
  } catch (error) {
    console.error(`[legacy] could not load ${src}`, error);
  }
}

/**
 * While a legacy page is mounted:
 *  - DOMContentLoaded / load listeners fire on the next tick (the document is already loaded);
 *  - other listeners and timers created by legacy scripts are recorded so they can be undone.
 */
function installLegacyRuntime() {
  const docAdd = document.addEventListener;
  const winAdd = window.addEventListener;
  const nativeSetInterval = window.setInterval;
  const nativeSetTimeout = window.setTimeout;
  const onloadDescriptor = Object.getOwnPropertyDescriptor(window, 'onload');
  const undo: Array<() => void> = [];
  let shimLoadEvents = true;

  const fromLegacy = () => (new Error().stack || '').includes(SCRIPT_TAG);
  const fire = (target: EventTarget, type: string, listener: EventListenerOrEventListenerObject) => {
    nativeSetTimeout.call(window, () => {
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
      if (!listener) return original.call(this, type, listener as never, options);
      if (shimLoadEvents && (type === 'DOMContentLoaded' || type === 'load')) {
        fire(target, type, listener);
        return;
      }
      if (fromLegacy()) undo.push(() => target.removeEventListener(type, listener, options));
      return original.call(this, type, listener, options);
    };

  document.addEventListener = wrap(document, docAdd) as typeof document.addEventListener;
  window.addEventListener = wrap(window, winAdd) as typeof window.addEventListener;
  window.setInterval = ((handler: TimerHandler, timeout?: number, ...args: unknown[]) => {
    const id = Reflect.apply(nativeSetInterval, window, [handler, timeout, ...args]) as number;
    if (fromLegacy()) undo.push(() => window.clearInterval(id));
    return id;
  }) as unknown as typeof window.setInterval;
  window.setTimeout = ((handler: TimerHandler, timeout?: number, ...args: unknown[]) => {
    const id = Reflect.apply(nativeSetTimeout, window, [handler, timeout, ...args]) as number;
    if (fromLegacy()) undo.push(() => window.clearTimeout(id));
    return id;
  }) as unknown as typeof window.setTimeout;
  Object.defineProperty(window, 'onload', {
    configurable: true,
    get: () => null,
    set: (fn: unknown) => {
      if (shimLoadEvents && typeof fn === 'function') fire(window, 'load', fn as EventListener);
    },
  });

  return {
    /** Called once the scripts have loaded: load events are no longer simulated. */
    loaded: () => { shimLoadEvents = false; },
    /** Called when the page unmounts. */
    dispose: () => {
      document.addEventListener = docAdd;
      window.addEventListener = winAdd;
      window.setInterval = nativeSetInterval;
      window.setTimeout = nativeSetTimeout;
      if (onloadDescriptor) Object.defineProperty(window, 'onload', onloadDescriptor);
      else delete (window as { onload?: unknown }).onload;
      undo.splice(0).forEach((fn) => { try { fn(); } catch { /* ignore */ } });
    },
  };
}

export default function LegacyShell({ styles, stylesheets, scripts = [], bodyStyle, bodyClassName, children }: Props) {
  const started = useRef(false);

  // Show the cached Pi price in the first frame (before the page scripts have loaded).
  useLayoutEffect(() => { paintCachedPiPrice(); }, []);

  // Runs the page's legacy scripts without reloading the document (see the notes above).
  useEffect(() => {
    if (started.current || scripts.length === 0) return;
    started.current = true;

    let cancelled = false;
    const added: HTMLScriptElement[] = [];
    const runtime = installLegacyRuntime();
    const seen = new Set<string>();

    void (async () => {
      for (const spec of scripts) {
        if (cancelled) break;
        const src = typeof spec === 'string' ? spec : spec.src;
        if (seen.has(src)) continue; // same file listed twice
        seen.add(src);
        await runLegacyScript(spec, added);
      }
      window.setTimeout(runtime.loaded, 50);
    })();

    return () => {
      cancelled = true;
      added.forEach((node) => node.remove());
      runtime.dispose();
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

  return (
    <>
      {styles ? <style dangerouslySetInnerHTML={{ __html: styles }} /> : null}
      {stylesheets?.map((href) => <link key={href} rel="stylesheet" href={href} />)}
      {children}
    </>
  );
}
