import type { Metadata } from 'next';
import MwPage from '@/components/pages/mw-page';

export const metadata: Metadata = { title: "Mobile World" };

export default function Page() {
  return <MwPage />;
}
