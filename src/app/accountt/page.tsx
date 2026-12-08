import type { Metadata } from 'next';
import AccounttPage from '@/components/pages/accountt-page';

export const metadata: Metadata = { title: "Tài Khoản - Pay of Pi" };

export default function Page() {
  return <AccounttPage />;
}
