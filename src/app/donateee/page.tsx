import type { Metadata } from 'next';
import DonateeePage from '@/components/pages/donateee-page';

export const metadata: Metadata = { title: "Tài Khoản - Pay of Pi" };

export default function Page() {
  return <DonateeePage />;
}
