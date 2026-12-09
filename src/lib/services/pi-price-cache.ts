/**
 * Shared Pi price cache for every Pay Of Pi feature (buy Pi, QR pay, top-up, deposit, electric,
 * water, internet, TV, train, airline ...).
 *
 * Every legacy script calls `fetch(".../api/pi-price")` on its own as soon as a page opens and, on
 * every navigation, started again from "Đang lấy giá Pi..." until the network answered (and a failed
 * or hanging request only recovered on the next 10 s tick). This module is installed once in the
 * root layout and sits in front of `window.fetch` for that single endpoint, so the scripts need no
 * change:
 *
 *  - the latest good price is kept in memory + localStorage and survives page changes / reloads;
 *  - concurrent requests share one network call (no duplicate calls at page start);
 *  - a price younger than FRESH_MS is answered instantly with no network;
 *  - otherwise the network is asked, but if it takes longer than SLOW_MS and a recent price exists
 *    the recent price is returned immediately while the refresh finishes in the background;
 *  - every network call has a timeout and one quick retry, so a hung request can no longer block the
 *    price (the old code only retried after the next 10 s tick);
 *  - on network failure a recent cached price is returned instead of an error;
 *  - the price is warmed on app start, on every route change and when the tab becomes visible, so the
 *    next page usually already has a price before its scripts run.
 */

const PRICE_URL = 'https://api.onlypi.me/server/payofpi/api/pi-price';
const CACHE_KEY = 'payofpi_pi_price_v1';

export const PI_PRICE_FRESH_MS = 3_000; // reuse without any network call
export const PI_PRICE_SLOW_MS = 700; // wait this long for a fresh price before using a recent one
export const PI_PRICE_STALE_SLOW_MS = 60_000; // oldest price that may be shown instead of waiting
export const PI_PRICE_STALE_ERROR_MS = 120_000; // oldest price that may be shown when the network fails
const ATTEMPTS = 2;
const ATTEMPT_TIMEOUT_MS = 3_000;
const WARM_MIN_AGE_MS = 5_000;

type Entry = { at: number; body: string };

// Captured at import time, before the legacy runtime patches timers per page: a request shared by
// several pages must never depend on a timer that belongs to one page.
const hasWindow = typeof window !== 'undefined';
const nativeSetTimeout = hasWindow ? window.setTimeout.bind(window) : undefined;
const nativeClearTimeout = hasWindow ? window.clearTimeout.bind(window) : undefined;

let memory: Entry | null = null;
let inflight: Promise<Entry> | null = null;
let baseFetch: typeof fetch | null = null;

function isValidBody(body: string): boolean {
  try {
    const data = JSON.parse(body);
    return data?.success === true && Number.isFinite(Number(data.priceUSDT)) && Number(data.priceUSDT) > 0;
  } catch {
    return false;
  }
}

function readCache(): Entry | null {
  if (memory) return memory;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Entry;
    if (parsed && typeof parsed.at === 'number' && typeof parsed.body === 'string' && isValidBody(parsed.body)) {
      memory = parsed;
      return parsed;
    }
  } catch { /* ignore */ }
  return null;
}

function writeCache(entry: Entry) {
  memory = entry;
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(entry)); } catch { /* storage full / private mode */ }
}

function isPiPriceRequest(input: RequestInfo | URL): boolean {
  try {
    const raw = input instanceof Request ? input.url : String(input);
    const url = new URL(raw, window.location.href);
    return /\/server\/payofpi\/api\/pi-price\/?$/.test(url.pathname) || /\/api\/payofpi-proxy\/api\/pi-price\/?$/.test(url.pathname);
  } catch {
    return false;
  }
}

function toResponse(entry: Entry): Response {
  return new Response(entry.body, { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Pi-Price-Age': String(Date.now() - entry.at) } });
}

function delay(ms: number): Promise<null> {
  return new Promise((resolve) => nativeSetTimeout!(() => resolve(null), ms));
}

/** One shared network refresh (timeout + one quick retry). Resolves with the new entry. */
function refresh(url: string = PRICE_URL): Promise<Entry> {
  if (inflight) return inflight;
  const request = baseFetch ?? window.fetch.bind(window);
  inflight = (async () => {
    let lastError: unknown = new Error('pi-price unavailable');
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      const controller = new AbortController();
      const timer = nativeSetTimeout!(() => controller.abort(), ATTEMPT_TIMEOUT_MS);
      try {
        const target = new URL(url, window.location.href);
        target.searchParams.set('t', String(Date.now()));
        const response = await request(target.toString(), { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error(`pi-price HTTP ${response.status}`);
        const body = await response.text();
        if (!isValidBody(body)) throw new Error('pi-price invalid payload');
        const entry = { at: Date.now(), body };
        writeCache(entry);
        return entry;
      } catch (error) {
        lastError = error;
      } finally {
        nativeClearTimeout!(timer);
      }
    }
    throw lastError;
  })().finally(() => { inflight = null; });
  return inflight;
}

async function servePrice(input: RequestInfo | URL): Promise<Response> {
  const url = input instanceof Request ? input.url : String(input);
  const cached = readCache();
  const age = cached ? Date.now() - cached.at : Infinity;

  if (cached && age <= PI_PRICE_FRESH_MS) return toResponse(cached);

  const pending = refresh(url);

  if (cached && age <= PI_PRICE_STALE_SLOW_MS) {
    const winner = await Promise.race([pending.catch(() => null), delay(PI_PRICE_SLOW_MS)]);
    return toResponse(winner ?? cached);
  }

  try {
    return toResponse(await pending);
  } catch (error) {
    if (cached && age <= PI_PRICE_STALE_ERROR_MS) return toResponse(cached);
    throw error;
  }
}

/** Fetches in the background when the cached price is older than `minAgeMs`. */
export function warmPiPrice(minAgeMs: number = WARM_MIN_AGE_MS): void {
  if (!hasWindow) return;
  const cached = readCache();
  if (cached && Date.now() - cached.at < minAgeMs) return;
  void refresh().catch(() => undefined);
}

/**
 * Paints the cached price into `#pi-price` right away, so a page shows a price in its first frame
 * instead of "Đang lấy giá Pi..." while its scripts are still loading. The page scripts then replace
 * it with the live value. Returns true when a price was painted.
 */
export function paintCachedPiPrice(): boolean {
  if (!hasWindow) return false;
  const element = document.getElementById('pi-price');
  const cached = readCache();
  if (!element || !cached || Date.now() - cached.at > PI_PRICE_STALE_SLOW_MS) return false;
  try {
    const price = Number(JSON.parse(cached.body).priceUSDT);
    if (!Number.isFinite(price) || price <= 0) return false;
    let label = '💱 Giá Pi';
    try {
      const lang = localStorage.getItem('lang') || 'vi';
      const dictionary = JSON.parse(localStorage.getItem(`payofpi_lang_dict_${lang}`) || 'null');
      if (dictionary?.pi_current_rate) label = dictionary.pi_current_rate;
    } catch { /* keep the default label */ }
    element.textContent = `${label}: ${price.toFixed(5)} USDT`;
    return true;
  } catch {
    return false;
  }
}

declare global {
  interface Window { __payofpiPriceCacheInstalled?: boolean }
}

/** Installs the cache in front of `window.fetch`. Safe to call more than once. */
export function installPiPriceCache(): void {
  if (!hasWindow || window.__payofpiPriceCacheInstalled) return;
  window.__payofpiPriceCacheInstalled = true;

  const original = window.fetch.bind(window);
  baseFetch = original;
  window.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    if (!isPiPriceRequest(input)) return original(input, init);
    return servePrice(input);
  }) as typeof window.fetch;

  warmPiPrice(0);
}
