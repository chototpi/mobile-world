import type { Metadata } from 'next';
import CheckwlPage from '@/components/pages/checkwl-page';

export const metadata: Metadata = { title: "Check ví Pi (M/G)" };

export default function Page() {
  return <CheckwlPage />;
}
