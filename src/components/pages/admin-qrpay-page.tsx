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
    
    .status {
    text-align: center;
    margin: 15px 0;
    font-weight: bold;
    }
    
    /* Toggle switch */
    .switch {
    position: relative;
    display: inline-block;
    width: 60px;
    height: 34px;
    }
    
    .switch input {
    opacity: 0;
    width: 0;
    height: 0;
    }
    
    .slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #ccc;
    transition: .4s;
    border-radius: 34px;
    }
    
    .slider:before {
    position: absolute;
    content: "";
    height: 26px;
    width: 26px;
    left: 4px;
    bottom: 4px;
    background-color: white;
    transition: .4s;
    border-radius: 50%;
    }
    
    input:checked + .slider {
    background-color: #4CAF50;
    }
    
    input:checked + .slider:before {
    transform: translateX(26px);
    }
    
    .center {
    text-align: center;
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
  "/secure/pages/admin-qrpay-1.js",
  "/secure/pages/admin-qrpay-2.js",
  "/secure/pages/admin-qrpay-3.js",
];

export default function AdminQrpayPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div id="username" style={{ display: "none" }}></div>
      <div>
        <div className="status" id="serviceStatus">🟢 QRPay đang BẬT</div>
        <div className="center">
          <label className="switch">
            <input type="checkbox" id="toggleQrpay" defaultChecked />
            {' '}
            <span className="slider"></span>
          </label>
        </div>
      </div>
      <div>
        <div className="status" id="payosServiceStatus">🟢 PayOS đang BẬT</div>
        <div className="center">
          <label className="switch">
            <input type="checkbox" id="togglePayos" defaultChecked />
            {' '}
            <span className="slider"></span>
          </label>
        </div>
      </div>
      <div className="boddy">
        <h2>📋 Các giao dịch chờ duyệt</h2>
        <p style={{ alignItems: "center", textAlign: "center" }}>
          💰 Balance:
          {' '}
          <span id="payosBalance">🔄 Đang tải...</span>
        </p>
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
        <h2>Lịch sử QR Pay (24h)</h2>
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>VNĐ</th>
              <th>Pi</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody id="payosHistory">
            <tr>
              <td colSpan={4} style={{ textAlign: "center" }}>🔄 Đang tải...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div id="billPopup" className="popup" style={{ display: "none", position: "fixed", top: "0", left: "0", width: "100%", height: "100%", background: "rgba(0,0,0,0.6)", justifyContent: "center", alignItems: "center" }}>
        <div style={{ background: "#fff", padding: "20px", borderRadius: "10px", width: "90%", maxWidth: "400px", textAlign: "center" }}>
          <h3>📤 Upload Bill Xác Nhận</h3>
          <input type="file" id="billFile" accept="image/*" style={{ margin: "10px 0" }} />
          {' '}
          <img id="billPreview" style={{ width: "50%", display: "none", margin: "10px auto auto", borderRadius: "6px" }} />
          <div style={{ marginTop: "15px" }}>
            <button onClick={(event) => legacyCall("submitBill")} className="btn approve">Gửi duyệt</button>
            <br />
            <button onClick={(event) => legacyCall("closeBillPopup")} className="btn reject">Đóng</button>
          </div>
        </div>
      </div>
      <button id="floatingBackButton" onClick={(event) => legacyCall("goBack")}>
        <span>←</span>
      </button>
    </LegacyShell>
  );
}
