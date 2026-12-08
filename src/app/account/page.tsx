import type { Metadata } from 'next';
import AccountPage from '@/components/pages/account-page';

export const metadata: Metadata = { title: "Tài Khoản - Pay of Pi" };

export default function Page() {
  return <AccountPage />;
}
