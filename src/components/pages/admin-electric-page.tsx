'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      margin: 0;
      padding-bottom: 80px; /* Để chừa khoảng cho footer cố định */
      font-family: 'Segoe UI', sans-serif;
      background: #f0f2f5;
    }

    h2 {
      text-align: center;
      margin-bottom: 20px;
    }
     
    header img {
      width: 100%;
      height: auto;
      display: block;
    }

    .boddy {
      padding: 20px;
    }

    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px 16px;
    }
    .card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 24px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
    }
    .username {
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 10px;
      text-align: center;
    }
    .btn {
      display: block;
      width: 100%;
      margin-top: 10px;
      padding: 12px;
      background-color: #ffcc00;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      background: white;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
      margin-top: 12px;
    }

    th, td {
      padding: 5px;
      border-bottom: 1px solid #eee;
      text-align: center;
      font-size: 11px;
    }

    tr.clickable { cursor: pointer; }

    th {
      background-color: #f9fafc;
    }

    .btn {
      padding: 6px 12px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: bold;
      font-size: 11px;
    }

    .approve {
      background-color: #00c853;
      color: white;
    }

    .reject {
      background-color: yellow;
      color: white;
    }`;

const SCRIPTS = [
  "/secure/admin4525.js",
  "/secure/lang.js",
  "/secure/pages/admin-electric-1.js",
];

export default function AdminElectricPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div id="username" style={{ display: "none" }}></div>
      <div className="boddy">
        <h2>📋 Các giao dịch chờ duyệt</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Code</th>
              <th>VNĐ</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody id="paymentTable">
            <tr>
              <td colSpan={6} style={{ textAlign: "center" }}>🔄 Đang tải...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div id="imageModal" style={{ display: "none", position: "fixed", top: "0", left: "0", width: "100%", height: "100%", background: "rgba(0,0,0,0.8)", textAlign: "center", zIndex: "9999" }}>
        <span onClick={(event) => legacyCall("closeImage")} style={{ color: "red", position: "absolute", top: "35px", right: "50px", fontSize: "30px", cursor: "pointer" }}>×</span>
        {' '}
        <img id="modalImg" style={{ maxWidth: "90%", maxHeight: "90%", marginTop: "40px" }} />
      </div>
    </LegacyShell>
  );
}
