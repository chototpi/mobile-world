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
      margin-bottom: 10px;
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
      padding: 16px 5px;
      border-bottom: 1px solid #eee;
      text-align: center;
      font-size: 11px;
    }

    tr.clickable { cursor: pointer; }

    th {
      background-color: #f9fafc;
    }

    .approve {
      background-color: #00c853;
      color: white;
    }

    .reject {
      background-color: yellow;
      color: white;
    }
    input { width: 400px; padding: 8px; border: 1px solid #ccc; border-radius: 4px; }
    button { padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
    button:hover { background-color: #0056b3; }
    .success { color: green; }
    .warning { color: orange; }
    .error { color: red; }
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
  "/secure/admin4525.js",
  "/secure/lang.js",
  "/secure/pages/admin-withdraw-1.js",
  "/secure/pages/admin-withdraw-2.js",
  "/secure/pages/admin-withdraw-3.js",
  "/secure/pages/admin-withdraw-4.js",
];

export default function AdminWithdrawPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="boddy">
        <p style={{ alignItems: "center", textAlign: "center" }}>
          Xin chào admin
          {' '}
          <span id="username">Chưa đăng nhập</span>
          {' '}
          !
        </p>
        <h2>📋 Các lệnh rút chờ duyệt</h2>
        <p style={{ alignItems: "center", textAlign: "center" }}>
          💰 Wallet Balance:
          {' '}
          <span id="walletBalance">🔄 Đang tải...</span>
        </p>
        <table border={1} cellPadding="8" cellSpacing="0" style={{ width: "100%", textAlign: "center" }}>
          <thead>
            <tr>
              <th>User</th>
              <th>Pi</th>
              <th>Wallet</th>
              <th>Time</th>
              <th>KYC</th>
            </tr>
          </thead>
          <tbody id="paymentTable">
            <tr>
              <td colSpan={5} style={{ textAlign: "center" }}>🔄 Đang tải...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="boddy">
        <h2>📊 Bảng kiểm tra người dùng</h2>
        <div style={{ marginBottom: "12px", textAlign: "center" }}>
          <input type="text" id="searchUser" style={{ fontSize: "16px", padding: "6px 10px", width: "220px" }} placeholder="Nhập username..." />
          {' '}
          <button onClick={(event) => legacyCall("loadHistory")} style={{ fontSize: "16px", padding: "6px 14px", marginLeft: "6px", cursor: "pointer" }}>🔍</button>
        </div>
        <table border={1} style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>⏰ Thời gian</th>
              <th>🔄 Biến động</th>
              <th>💰 Số dư sau</th>
              <th>📝 Ghi chú</th>
            </tr>
          </thead>
          <tbody id="historyTable">
            <tr>
              <td colSpan={4} style={{ textAlign: "center" }}>⏳ Chưa có dữ liệu</td>
            </tr>
          </tbody>
        </table>
        <h2>📝 Lịch sử rút Pi 24h</h2>
        <table border={1} style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>User</th>
              <th>amount</th>
              <th>Status</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody id="historyWithdrawPi24h">
            <tr>
              <td colSpan={4} style={{ textAlign: "center" }}>⏳ Chưa có dữ liệu</td>
            </tr>
          </tbody>
        </table>
      </div>
      <button id="floatingBackButton" onClick={(event) => legacyCall("goBack")}>
        <span>←</span>
      </button>
    </LegacyShell>
  );
}
