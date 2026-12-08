import type { Metadata } from 'next';
import RutpiPage from '@/components/pages/rutpi-page';

export const metadata: Metadata = { title: "Rút Pi" };

export default function Page() {
  return <RutpiPage />;
}
