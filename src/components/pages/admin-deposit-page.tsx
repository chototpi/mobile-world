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
      margin-top: 0px;
      padding: 7px;
      background-color: #ffcc00;
      border: none;
      border-radius: 8px;
      font-size: 14px;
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
      padding: 20px 6px;
      border-bottom: 1px solid #eee;
      text-align: center;
      font-size: 11px;
    }

    th {
      background-color: #f9fafc;
    }

    tr:nth-child(odd) {
      background-color: #fafafa;
    }

    tr:nth-child(even) {
      background-color: #fff;
    }

    .approve {
      background-color: #00c853;
      color: white;
    }

    .reject {
      background-color: yellow;
      color: red;
    }
    		#floatingBackButton {
    position: fixed;
    bottom: 85px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 9999;

    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;

    padding: 11px 26px;
    border: none;
    border-radius: 30px;

    background: #6c757d;
    color: #fff;

    font-size: 15px;
    font-weight: 600;

    box-shadow: 0 3px 12px rgba(0,0,0,0.25);
    cursor: pointer;
}

#floatingBackButton:active {
    transform: translateX(-50%) scale(0.95);
}`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "/secure/admin4525.js",
  "/secure/lang.js",
  "/secure/pages/admin-deposit-1.js",
  "/secure/pages/admin-deposit-2.js",
  "/secure/pages/admin-deposit-3.js",
];

export default function AdminDepositPage() {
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
              <th>Bank</th>
              <th>Số TK</th>
              <th>VNĐ</th>
              <th>Pi</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody id="paymentTable">
            <tr>
              <td colSpan={7} style={{ textAlign: "center" }}>🔄 Đang tải...</td>
            </tr>
          </tbody>
        </table>
        <h2>Lịch sử Card Top-up (24h)</h2>
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>VNĐ</th>
              <th>Pi</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody id="historyDeposit24h">
            <tr>
              <td colSpan={4} style={{ textAlign: "center" }}>🔄 Đang tải...</td>
            </tr>
          </tbody>
        </table>
        <div id="qrModal" style={{ display: "none", position: "fixed", top: "0", left: "0", width: "100%", height: "100%", background: "rgba(0,0,0,0.7)", zIndex: "9999", justifyContent: "center", alignItems: "center" }}>
          <div style={{ background: "#fff", borderRadius: "12px", textAlign: "center", width: "90%", boxShadow: "0 4px 15px rgba(0,0,0,0.3)" }}>
            <br />
            <img id="qrImage" alt="VietQR" style={{ width: "90%", height: "auto", borderRadius: "8px", border: "1px solid #ddd" }} />
            <div style={{ marginTop: "10px", marginBottom: "10px", display: "flex", gap: "10px", justifyContent: "center" }}>
              <button onClick={(event) => legacyCall("closeQrModal")} style={{ background: "#666", color: "#fff", border: "none", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", fontSize: "13px" }}>Đóng</button>
            </div>
          </div>
        </div>
      </div>
      <button id="floatingBackButton" onClick={(event) => legacyCall("goBack")}>
        <span>←</span>
      </button>
    </LegacyShell>
  );
}
