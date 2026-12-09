'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import FooterNav from '@/components/footer-nav';
import { FOOTER_ROUTES } from '@/lib/footer-routes';
import { resolveInternalUrl } from '@/components/legacy-shell';
import { installPiPriceCache, warmPiPrice } from '@/lib/services/pi-price-cache';

// Installed as early as possible (module load), before any page script asks for the price.
installPiPriceCache();

type Labels = { home?: string; pifind?: string; assets?: string; chat?: string; account?: string };
const dictionaryCache = new Map<string, Record<string, string>>();

/**
 * Lives in the root layout, so it is NOT remounted when the route changes:
 *  - registers the client-side navigation used by legacy scripts / inline handlers
 *    (replaces `window.location.href = ...`, which forced a full page reload);
 *  - renders the bottom navigation once instead of once per page (no flash on every navigation).
 */
export default function AppChrome() {
  const router = useRouter();
  const pathname = usePathname();
  const [labels, setLabels] = useState<Labels | undefined>();

  useEffect(() => {
    window.__legacyGo = (url: string, replace?: boolean) => {
      const target = resolveInternalUrl(url);
      if (!target) {
        if (replace) window.location.replace(url);
        else window.location.assign(url);
        return;
      }
      if (replace) router.replace(target);
      else router.push(target);
    };
  }, [router]);

  // Keep the Pi price warm so the next page already has it when its scripts start.
  useEffect(() => { warmPiPrice(); }, [pathname]);
  useEffect(() => {
    const onVisible = () => { if (document.visibilityState === 'visible') warmPiPrice(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const lang = localStorage.getItem('lang') || 'vi';
      if (lang === 'vi') { setLabels(undefined); return; }
      try {
        let dictionary = dictionaryCache.get(lang);
        if (!dictionary) {
          dictionary = (await (await fetch(`/lang/${lang}.json`)).json()) as Record<string, string>;
          dictionaryCache.set(lang, dictionary);
        }
        if (!cancelled) setLabels({ home: dictionary.footer_home, assets: dictionary.footer_asset, chat: dictionary.footer_speech, account: dictionary.footer_account });
      } catch { /* keep default labels */ }
    };
    void load();
    const onLang = () => void load();
    window.addEventListener('payofpi:lang', onLang);
    return () => { cancelled = true; window.removeEventListener('payofpi:lang', onLang); };
  }, []);

  if (!FOOTER_ROUTES.has(pathname)) return null;
  return <FooterNav labels={labels} />;
}
