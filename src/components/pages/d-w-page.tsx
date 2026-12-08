'use client';

import LegacyShell, { reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      margin: 0;
      padding-bottom: 80px; /* Để chừa khoảng cho footer cố định */
      font-family: 'Segoe UI', sans-serif;
      background: #f0f2f5;
    }
    .bodyy {
        background: #f7f9fc;
        padding: 12px;
    }
    header img {
      width: 100%;
      height: auto;
      display: block;
    }
    
        h3 {
      margin: 20px 0 10px;
      text-align: center;
    }
    .history-table {
        width: 100%;
        max-width: 500px;
        background: #fff;
        border-radius: 10px;
        border-collapse: collapse;
        margin-top: 12px;
        font-size: 14px;
        /* 👈 Giảm cỡ chữ toàn bảng */
    }
    .history-table th,
    .history-table td {
        padding: 4px 6px;
        border-bottom: 1px solid #eee;
        text-align: center;
    }

    .history-table thead tr {
        background: #fafafa;
    }`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "/secure/pages/d-w-1.js",
  "/secure/lang.js",
];

export default function DWPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="bodyy">
        <div className="history-table">
          <h3 style={{ padding: "20px" }}>LỊCH SỬ NẠP RÚT PI</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th>Time</th>
                <th>Pi</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="historyBody">
              <tr>
                <td colSpan={3} style={{ textAlign: "center" }}>Đang tải...</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </LegacyShell>
  );
}
