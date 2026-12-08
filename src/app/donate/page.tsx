import type { Metadata } from 'next';
import DonatePage from '@/components/pages/donate-page';

export const metadata: Metadata = { title: "Tài Khoản - Pay of Pi" };

export default function Page() {
  return <DonatePage />;
}
