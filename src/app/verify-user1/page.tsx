import type { Metadata } from 'next';
import VerifyUser1Page from '@/components/pages/verify-user1-page';

export const metadata: Metadata = { title: "Xác minh danh tính (KYC) | Pay Of Pi" };

export default function Page() {
  return <VerifyUser1Page />;
}
