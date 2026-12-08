import type { Metadata } from 'next';
import EarnpiPage from '@/components/pages/earnpi-page';

export const metadata: Metadata = { title: "Earn Pi" };

export default function Page() {
  return <EarnpiPage />;
}
