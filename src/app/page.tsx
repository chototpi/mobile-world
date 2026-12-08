'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

type Language = 'en' | 'vi' | 'id' | 'ms' | 'zh' | 'ko' | 'jp' | 'hi';
type Dictionary = Record<string, string>;

const dictionaries: Record<Language, Dictionary> = {
  en: require('../../public/lang/en.json'), vi: require('../../public/lang/vi.json'),
  id: require('../../public/lang/id.json'), ms: require('../../public/lang/ms.json'),
  zh: require('../../public/lang/zh.json'), ko: require('../../public/lang/ko.json'),
  jp: require('../../public/lang/jp.json'), hi: require('../../public/lang/hi.json'),
};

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

const services = [
  { slug: 'qrpay', image: 'qrcode.png', key: 'service_qr', fallback: 'Thanh toán QR' },
  { slug: 'buypi', image: 'buypi.png', key: 'service_buypi', fallback: 'Mua Pi' },
  { slug: 'topup', image: 'topup.png', key: 'service_topup', fallback: 'Nạp tiền Mobile' },
  { slug: 'deposit', image: 'atm.png', key: 'service_deposit', fallback: 'Nạp tiền ATM' },
  { slug: 'piswap', image: 'piswap.png', key: 'service_piswap', fallback: 'Pi ⇌ OUSD' },
  { slug: 'shopping', image: 'shopping.png', key: 'service_shopping', fallback: 'Mua sắm' },
  { slug: 'electric', image: 'electric.png', key: 'service_electric', fallback: 'Nạp tiền điện' },
  { slug: 'water', image: 'water.png', key: 'service_water', fallback: 'Nạp tiền nước' },
  { slug: 'internet', image: 'internet.png', key: 'service_internet', fallback: 'Cước Internet' },
  { slug: 'television', image: 'television.png', key: 'service_tv', fallback: 'Cước Tivi' },
  { slug: 'train', image: 'train.png', key: 'service_train', fallback: 'Vé Tàu' },
  { slug: 'airline', image: 'airline.png', key: 'service_airline', fallback: 'Vé Máy Bay' },
];

function countryCode(country: string) {
  const map: Record<string, string> = {
    'United States': 'US', 'Việt Nam': 'VN', China: 'CN', Japan: 'JP', Korea: 'KR',
    India: 'IN', Nigeria: 'NG', Philippines: 'PH', Indonesia: 'ID', Malaysia: 'MY',
  };
  return map[country] || country.toUpperCase();
}

export default function HomePage() {
  const [language, setLanguage] = useState<Language>('vi');
  const [country, setCountry] = useState('Việt Nam');
  const [draftLanguage, setDraftLanguage] = useState<Language>('vi');
  const [draftCountry, setDraftCountry] = useState('Việt Nam');
  const [modalOpen, setModalOpen] = useState(false);
  const [tab, setTab] = useState<'language' | 'country'>('language');
  const t = useMemo(() => dictionaries[language] || dictionaries.vi, [language]);

  useEffect(() => {
    const savedLanguage = localStorage.getItem('lang') as Language | null;
    const savedCountry = localStorage.getItem('country');
    if (savedLanguage && dictionaries[savedLanguage]) setLanguage(savedLanguage);
    if (savedCountry) setCountry(savedCountry);
    if (savedLanguage && dictionaries[savedLanguage]) setDraftLanguage(savedLanguage);
    if (savedCountry) setDraftCountry(savedCountry);
  }, []);

  function saveLanguage() {
    setLanguage(draftLanguage);
    localStorage.setItem('lang', draftLanguage);
    setModalOpen(false);
  }
  function saveCountry() {
    setCountry(draftCountry);
    localStorage.setItem('country', draftCountry);
    setModalOpen(false);
  }

  return (
    <main className="home-page">
      <header className="home-header">
        <img className="home-banner" src="/image/payheader.jpg" alt="Pay Of Pi" />
        <button className="locale-button" onClick={() => { setDraftLanguage(language); setDraftCountry(country); setModalOpen(v => !v); }}>
          🌐 {language.toUpperCase()} - {countryCode(country)}
        </button>
      </header>

      <section className="services-section">
        <h1>{t.service_choice || 'LỰA CHỌN DỊCH VỤ'}</h1>
        <div className="services-grid">
          {services.map(service => (
            <Link className="service-card" href={`/${service.slug}`} key={service.slug}>
              <span className="service-image-wrap"><img src={`/image/${service.image}`} alt="" /></span>
              <span className="service-title">{t[service.key] || service.fallback}</span>
            </Link>
          ))}
        </div>
      </section>

      <footer className="bottom-nav" aria-label="Main navigation">
        <Link href="/" className="bottom-nav-item"><span className="nav-icon">⌂</span><span>{t.footer_home || 'Trang chủ'}</span></Link>
        <Link href="/pifind/pifind" className="bottom-nav-item"><img src="/image/pifind.svg" alt="" /><span>Pi find</span></Link>
        <Link href="/assets" className="bottom-nav-item"><span className="nav-icon">◈</span><span>{t.footer_asset || 'Tài sản'}</span></Link>
        <Link href="/chat" className="bottom-nav-item"><span className="nav-icon">☏</span><span>{t.footer_speech || 'Trò chuyện'}</span></Link>
        <Link href="/me" className="bottom-nav-item"><span className="nav-icon">♙</span><span>{t.footer_account || 'Của tôi'}</span></Link>
      </footer>

      {modalOpen && (
        <div className="locale-backdrop" onClick={() => setModalOpen(false)}>
          <section className="locale-modal" role="dialog" aria-modal="true" aria-label="Language and country" onClick={e => e.stopPropagation()}>
            <div className="locale-tabs">
              <button className={tab === 'language' ? 'active' : ''} onClick={() => setTab('language')}>🔤 Language</button>
              <button className={tab === 'country' ? 'active' : ''} onClick={() => setTab('country')}>🌎 Country</button>
            </div>
            {tab === 'language' ? (
              <div className="locale-options">
                {languages.map(item => <button key={item.code} className={draftLanguage === item.code ? 'selected' : ''} onClick={() => setDraftLanguage(item.code)}>{item.label}</button>)}
                <button className="locale-save" onClick={saveLanguage}>OK</button>
              </div>
            ) : (
              <div className="locale-options">
                {countries.map(([value, label]) => <button key={value} className={draftCountry === value ? 'selected' : ''} onClick={() => setDraftCountry(value)}>{label}</button>)}
                <button className="locale-save" onClick={saveCountry}>OK</button>
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
