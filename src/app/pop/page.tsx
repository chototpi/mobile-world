import type { Metadata } from 'next';
import PopPage from '@/components/pages/pop-page';

export const metadata: Metadata = { title: "Pay Of Pi" };

export default function Page() {
  return <PopPage />;
}
