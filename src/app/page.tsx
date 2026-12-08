'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import FooterNav from '@/components/footer-nav';
import SiteHeader from '@/components/site-header';

type Language = 'en' | 'vi' | 'id' | 'ms' | 'zh' | 'ko' | 'jp' | 'hi';
type Dictionary = Record<string, string>;

const dictionaries: Record<Language, Dictionary> = {
  en: require('../../public/lang/en.json'), vi: require('../../public/lang/vi.json'),
  id: require('../../public/lang/id.json'), ms: require('../../public/lang/ms.json'),
  zh: require('../../public/lang/zh.json'), ko: require('../../public/lang/ko.json'),
  jp: require('../../public/lang/jp.json'), hi: require('../../public/lang/hi.json'),
};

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

export default function HomePage() {
  const [language, setLanguage] = useState<Language>('vi');
  const t = useMemo(() => dictionaries[language] || dictionaries.vi, [language]);

  useEffect(() => {
    const savedLanguage = localStorage.getItem('lang') as Language | null;
    if (savedLanguage && dictionaries[savedLanguage]) setLanguage(savedLanguage);
  }, []);

  return (
    <main className="home-page">
      <SiteHeader onLanguageChange={setLanguage} />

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

      <FooterNav labels={{
        home: t.footer_home || 'Trang chủ',
        pifind: 'Pi find',
        assets: t.footer_asset || 'Tài sản',
        chat: t.footer_speech || 'Trò chuyện',
        account: t.footer_account || 'Của tôi',
      }} />

    </main>
  );
}
