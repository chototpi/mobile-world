'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type FooterNavProps = {
  labels?: {
    home?: string;
    pifind?: string;
    assets?: string;
    chat?: string;
    account?: string;
  };
};

const items = [
  { key: 'home', href: '/', image: '/image/home.png', alt: 'home' },
  { key: 'pifind', href: '/pifind/pifind', image: '/image/pifind.svg', alt: 'pifind' },
  { key: 'assets', href: '/assets', image: '/image/asset.png', alt: 'assets' },
  { key: 'chat', href: '/chat', image: '/image/chat.png', alt: 'chat' },
  { key: 'account', href: '/me', image: '/image/account.png', alt: 'account' },
] as const;

const defaultLabels = {
  home: 'Trang chủ',
  pifind: 'Pi find',
  assets: 'Tài sản',
  chat: 'Trò chuyện',
  account: 'Của tôi',
};

export default function FooterNav({ labels }: FooterNavProps) {
  const pathname = usePathname();
  const text = { ...defaultLabels, ...labels };

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {items.map((item) => {
        const active = item.href === '/'
          ? pathname === '/'
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.key}
            href={item.href}
            className={`bottom-nav-item${active ? ' active' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            <Image src={item.image} alt={item.alt} width={24} height={24} />
            <span>{text[item.key]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
