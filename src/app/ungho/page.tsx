import type { Metadata } from 'next';
import UnghoPage from '@/components/pages/ungho-page';

export const metadata: Metadata = { title: "Donate" };

export default function Page() {
  return <UnghoPage />;
}
