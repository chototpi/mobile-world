import type { Metadata } from 'next';
import AdminKycPage from '@/components/pages/admin-kyc-page';

export const metadata: Metadata = { title: "Admin Duyệt KYC | Pay Of Pi" };

export default function Page() {
  return <AdminKycPage />;
}
