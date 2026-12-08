import type { Metadata } from 'next';
import Account1Page from '@/components/pages/account1-page';

export const metadata: Metadata = { title: "Tài Khoản - Pay of Pi" };

export default function Page() {
  return <Account1Page />;
}
