import type { Metadata } from 'next';
import NotifyPage from '@/components/pages/notify-page';

export const metadata: Metadata = { title: "Đối Tác - Pay of Pi" };

export default function Page() {
  return <NotifyPage />;
}
