import type { Metadata } from 'next';
import InternetPage from '@/components/pages/internet-page';

export const metadata: Metadata = { title: "Thanh toán cước internet - Pay of Pi" };

export default function Page() {
  return <InternetPage />;
}
