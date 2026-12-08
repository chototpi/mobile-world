import type { Metadata } from 'next';
import AaaccountPage from '@/components/pages/aaaccount-page';

export const metadata: Metadata = { title: "Tài Khoản - Pay of Pi" };

export default function Page() {
  return <AaaccountPage />;
}
