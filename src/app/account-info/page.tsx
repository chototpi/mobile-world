import type { Metadata } from 'next';
import AccountInfoPage from '@/components/pages/account-info-page';

export const metadata: Metadata = { title: "Tài Khoản - Pay of Pi" };

export default function Page() {
  return <AccountInfoPage />;
}
