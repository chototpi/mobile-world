import type { Metadata } from 'next';
import SendpiiPage from '@/components/pages/sendpii-page';

export const metadata: Metadata = { title: "Rút Pi" };

export default function Page() {
  return <SendpiiPage />;
}
