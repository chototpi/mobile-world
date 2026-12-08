import type { Metadata } from 'next';
import SendpiCuPage from '@/components/pages/sendpi-cu-page';

export const metadata: Metadata = { title: "Rút Pi" };

export default function Page() {
  return <SendpiCuPage />;
}
