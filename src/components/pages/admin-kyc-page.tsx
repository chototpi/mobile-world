'use client';

import LegacyShell, { reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body { font-family: Arial, sans-serif; background: #fafafa; margin: 0; }
  header img { width: 100%; height: auto; display: block; }
  h2 { text-align: center; margin-bottom: 10px; margin-top: 5px; }
  .container { padding: 20px; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; background: #fff; box-shadow: 0 2px 6px rgba(0,0,0,0.1); }
  th, td { border: 1px solid #ddd; padding: 8px; text-align: center; }
  th { background: #6c2bd9; color: white; }
  img { width: 60px; height: 40px; object-fit: cover; margin: 2px; border-radius: 4px; }
  .approved { color: green; font-weight: bold; }
  .pending { color: orange; font-weight: bold; }
  .rejected { color: red; font-weight: bold; }
  .approve { background: #4CAF50; color: white; border: none; padding: 5px 10px; cursor: pointer; border-radius: 4px; }
  .reject { background: #f44336; color: white; border: none; padding: 5px 10px; cursor: pointer; border-radius: 4px; margin-left: 5px; }
  button.view-detail {
    background: #2196F3; color: white; border: none;
    padding: 6px 10px; border-radius: 4px; cursor: pointer;
  }`;

const SCRIPTS = [
  "/secure/admin4525.js",
  "/secure/lang.js",
  "/secure/pages/admin-kyc-1.js",
];

export default function AdminKycPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div id="username" style={{ display: "none" }}></div>
      <div className="container">
        <h2>📋 Danh sách KYC chờ duyệt</h2>
        <table id="kycTable">
          <thead>
            <tr>
              <th>Họ tên</th>
              <th>Ngày sinh</th>
              <th>Quốc gia</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={5} style={{ textAlign: "center" }}>Đang tải...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </LegacyShell>
  );
}
