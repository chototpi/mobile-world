import type { Metadata } from 'next';
import TelevisionPage from '@/components/pages/television-page';

export const metadata: Metadata = { title: "Thanh toán cước truyển hình - Pay of Pi" };

export default function Page() {
  return <TelevisionPage />;
}
