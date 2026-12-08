import type { Metadata } from 'next';
import DonateePage from '@/components/pages/donatee-page';

export const metadata: Metadata = { title: "Tài Khoản - Pay of Pi" };

export default function Page() {
  return <DonateePage />;
}
