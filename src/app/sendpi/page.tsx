import type { Metadata } from 'next';
import SendpiPage from '@/components/pages/sendpi-page';

export const metadata: Metadata = { title: "Rút Pi" };

export default function Page() {
  return <SendpiPage />;
}
