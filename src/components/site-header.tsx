'use client';

import { useEffect, useState } from 'react';

type SiteHeaderProps = { onLanguageChange?: (language: Language) => void; onCountryChange?: (country: string) => void;
  /** The language/country button is only shown on the home page. */
  showLocale?: boolean;
};

type Language = 'en' | 'vi' | 'id' | 'ms' | 'zh' | 'ko' | 'jp' | 'hi';
const languages: { code: Language; label: string }[] = [
  { code: 'en', label: '🇺🇸 English' }, { code: 'vi', label: '🇻🇳 Tiếng Việt' },
  { code: 'id', label: '🇮🇩 Bahasa Indonesia' }, { code: 'ms', label: '🇲🇾 Bahasa Melayu' },
  { code: 'zh', label: '🇨🇳 中文' }, { code: 'ko', label: '🇰🇷 한국어' },
  { code: 'jp', label: '🇯🇵 日本語' }, { code: 'hi', label: '🇮🇳 हिंदी' },
];
const countries = [
  ['United States', '🇺🇸 United States'], ['Việt Nam', '🇻🇳 Việt Nam'], ['China', '🇨🇳 China'],
  ['Japan', '🇯🇵 Japan'], ['Korea', '🇰🇷 Korea'], ['India', '🇮🇳 India'],
  ['Nigeria', '🇳🇬 Nigeria'], ['Philippines', '🇵🇭 Philippines'],
  ['Indonesia', '🇮🇩 Indonesia'], ['Malaysia', '🇲🇾 Malaysia'],
] as const;
function getCountryCode(country: string) {
  const map: Record<string, string> = {
    'United States': 'US', 'Việt Nam': 'VN', China: 'CN', Japan: 'JP', Korea: 'KR',
    India: 'IN', Nigeria: 'NG', Philippines: 'PH', Indonesia: 'ID', Malaysia: 'MY',
  };
  return map[country] || country.toUpperCase();
}

/** Shared Pay Of Pi banner/header for every page except Pi Find. */
export default function SiteHeader({ onLanguageChange, onCountryChange, showLocale = true }: SiteHeaderProps) {
  const [language, setLanguage] = useState<Language>('vi');
  const [country, setCountry] = useState('Việt Nam');
  const [draftLanguage, setDraftLanguage] = useState<Language>('vi');
  const [draftCountry, setDraftCountry] = useState('Việt Nam');
  const [modalOpen, setModalOpen] = useState(false);
  const [tab, setTab] = useState<'language' | 'country'>('language');

  useEffect(() => {
    const savedLanguage = localStorage.getItem('lang') as Language | null;
    const savedCountry = localStorage.getItem('country');
    if (savedLanguage && languages.some(item => item.code === savedLanguage)) {
      setLanguage(savedLanguage);
      setDraftLanguage(savedLanguage);
    }
    if (savedCountry) {
      setCountry(savedCountry);
      setDraftCountry(savedCountry);
    }
  }, []);

  const saveLanguage = () => {
    setLanguage(draftLanguage);
    onLanguageChange?.(draftLanguage);
    localStorage.setItem('lang', draftLanguage);
    window.dispatchEvent(new Event('payofpi:lang'));
    setModalOpen(false);
  };
  const saveCountry = () => {
    setCountry(draftCountry);
    localStorage.setItem('country', draftCountry);
    setModalOpen(false);
    onCountryChange?.(draftCountry);
  };

  return <>
    <header className="home-header site-header">
      <img className="home-banner" src="/image/payheader.jpg" alt="Pay Of Pi" />
      {showLocale && <button className="locale-button" type="button" onClick={() => {
        setDraftLanguage(language); setDraftCountry(country); setModalOpen(value => !value);
      }}>
        🌐 {language.toUpperCase()} - {getCountryCode(country)}
      </button>}
    </header>
    {showLocale && modalOpen && <div className="locale-backdrop" onClick={() => setModalOpen(false)}>
      <section className="locale-modal" role="dialog" aria-modal="true" aria-label="Language and country" onClick={event => event.stopPropagation()}>
        <div className="locale-tabs">
          <button type="button" className={tab === 'language' ? 'active' : ''} onClick={() => setTab('language')}>🔤 Language</button>
          <button type="button" className={tab === 'country' ? 'active' : ''} onClick={() => setTab('country')}>🌎 Country</button>
        </div>
        {tab === 'language' ? <div className="locale-options">
          {languages.map(item => <button type="button" key={item.code} className={draftLanguage === item.code ? 'selected' : ''} onClick={() => setDraftLanguage(item.code)}>{item.label}</button>)}
          <button type="button" className="locale-save" onClick={saveLanguage}>OK</button>
        </div> : <div className="locale-options">
          {countries.map(([value, label]) => <button type="button" key={value} className={draftCountry === value ? 'selected' : ''} onClick={() => setDraftCountry(value)}>{label}</button>)}
          <button type="button" className="locale-save" onClick={saveCountry}>OK</button>
        </div>}
      </section>
    </div>}
  </>;
}
