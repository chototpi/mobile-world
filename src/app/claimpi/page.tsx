import type { Metadata } from 'next';
import ClaimpiPage from '@/components/pages/claimpi-page';

export const metadata: Metadata = { title: "Yêu cầu Claim Pi" };

export default function Page() {
  return <ClaimpiPage />;
}
