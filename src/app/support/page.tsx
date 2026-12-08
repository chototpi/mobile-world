import type { Metadata } from 'next';
import SupportPage from '@/components/pages/support-page';

export const metadata: Metadata = { title: "Tài Khoản - Pay of Pi" };

export default function Page() {
  return <SupportPage />;
}
