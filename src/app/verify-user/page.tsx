import type { Metadata } from 'next';
import VerifyUserPage from '@/components/pages/verify-user-page';

export const metadata: Metadata = { title: "Xác minh danh tính (KYC) | Pay Of Pi" };

export default function Page() {
  return <VerifyUserPage />;
}
