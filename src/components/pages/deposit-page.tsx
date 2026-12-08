'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`html, body {
        width: 100%;
        min-height: 100%;
        margin: 0;
        padding: 0;
    }

    body {
        font-family: 'Segoe UI', sans-serif;
        background: #f7f9fc;
        color: #333;
        overflow-x: hidden;
    }

    /* Header luôn phủ toàn bộ chiều ngang màn hình */
    header {
        width: 100%;
        margin: 0;
        padding: 0;
    }

    header img {
        display: block;
        width: 100%;
        max-width: 100%;
        height: auto;
    }

    /* Khung nội dung chính được căn giữa */
    .bodyy {
        width: 100%;
        max-width: 532px;
        margin: 0 auto;
        padding: 12px;
        box-sizing: border-box;
        background: #f7f9fc;
    }

    .section {
      width: 100%;
      max-width: 500px;
      background: #fff;
      border: 1px solid #e0e6ed;
      padding: 16px;
      border-radius: 10px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      box-sizing: border-box;
    }

    h2 {
      text-align: center;
      margin-bottom: 20px;
      color: #444;
    }

    label {
      margin-top: 12px;
      display: block;
      font-weight: 500;
    }

    input,
    select {
      width: 100%;
      padding: 6px;
      margin-top: 5px;
      font-size: 16px;
      border: 1px solid #ccc;
      border-radius: 8px;
      background: #fafafa;
      box-sizing: border-box;
    }

    input[type="tel"] {
      width: 100%;
      padding: 6px;
      margin-top: 5px;
      font-size: 16px;
      border: 1px solid #ccc;
      border-radius: 8px;
      background: #fafafa;
      box-sizing: border-box;
    }

    select:focus,
    input:focus {
      border-color: #ffcc00;
      outline: none;
      background-color: #fff;
    }

    .price-info {
      margin-top: 18px;
      font-weight: bold;
      color: #007f00;
      text-align: center;
      font-size: 16px;
    }

    .btn {
      display: block;
      margin-top: 25px;
      width: 100%;
      padding: 12px;
      background: linear-gradient(to right, #ffce00, #ffd633);
      border: none;
      border-radius: 8px;
      font-size: 17px;
      font-weight: bold;
      color: #333;
      cursor: pointer;
      transition: background 0.3s, transform 0.1s;
    }

    .btn:hover {
      background: linear-gradient(to right, #ffd633, #ffe066);
    }

    .btn:active {
      transform: scale(0.98);
    }

    .countdown {
      text-align: center;
      color: #888;
      font-size: 14px;
      margin-bottom: 10px;
    }

    .history-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
      font-size: 11px;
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
  "/secure/signin.js?v=20112026",
  "/secure/pages/deposit-1.js",
  "/secure/pages/deposit-2.js",
  "/secure/pages/deposit-3.js",
  "/secure/lang.js",
  "/secure/deposit.js?v=20261102",
];

export default function DepositPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="bodyy">
        <div className="section">
          <h2 data-i18n="deposit_payment_title">Nạp Tiền Vào Tài Khoản</h2>
          <div id="loginBox" style={{ textAlign: "center", display: "none" }}>
            <button onClick={(event) => legacyCall("signIn")} data-i18n="unverified" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "10px", padding: "8px 30px", fontSize: "14px", fontWeight: "600", color: "#fff", background: "#84c8e8", border: "none", borderRadius: "12px", cursor: "pointer", boxShadow: "0 4px 12px #84c8e8", transition: "all 0.25s ease" }}>Login with Pi</button>
          </div>
          <p id="userBox" style={{ textAlign: "center", display: "none" }}>
            <span data-i18n="greeting_user">Xin chào</span>
            {' '}
            <span id="username"></span>
          </p>
          <div id="pi-price" style={{ textAlign: "center", marginBottom: "10px" }} data-i18n="loading_price">🔄 Đang lấy giá Pi...</div>
          <div id="countdown" className="countdown" data-i18n="countdown_update">⏳ Cập nhật giá sau: 10 giây</div>
          <label htmlFor="fullname" data-i18n="label_fullname">Họ và tên:</label>
          {' '}
          <input type="text" id="fullname" placeholder="VD: Nguyễn Văn A" data-i18n-placeholder="placeholder_fullname" required />
          <label htmlFor="accountNumber" data-i18n="label_account_number">Số tài khoản:</label>
          {' '}
          <input type="number" id="accountNumber" placeholder="Số tài khoản ngân hàng" data-i18n-placeholder="placeholder_account_number" required />
          {' '}
          <label htmlFor="bank" data-i18n="label_bank">Ngân hàng:</label>
          {' '}
          <select id="bank" required>
            <option value="" data-i18n="option_select_bank">--Chọn Ngân Hàng--</option>
            <option value="Vietcombank">VietcomBank</option>
            <option value="BIDV">BIDV</option>
            <option value="Techcombank">TechcomBank</option>
            <option value="ACB">ACB</option>
            <option value="MB Bank">MB Bank</option>
            <option value="VietinBank">VietinBank</option>
            <option value="AgriBank">AgriBank</option>
            <option value="SacomBank">SacomBank</option>
            <option value="VPBank">VPBank</option>
            <option value="VIB">VIB</option>
            <option value="TPBank">TPBank</option>
            <option value="SHB">SHB</option>
            <option value="SCB">SCB</option>
            <option value="OCB">OCB</option>
            <option value="ABBANK">ABBANK</option>
            <option value="EximBank">EximBank</option>
            <option value="SEABANK">SEABANK</option>
          </select>
          {' '}
          <label htmlFor="amount" data-i18n="label_deposit_amount">Số tiền muốn nạp (VNĐ):</label>
          {' '}
          <input type="text" id="amount" placeholder="VD: 200000" inputMode="numeric" data-i18n-placeholder="placeholder_deposit_amount" min="50000" max="10000000" required />
          <div className="price-info">
            <span data-i18n="pi_payment_amount">Số Pi cần thanh toán:</span>
            {' '}
            <span id="pi-amount">...</span>
          </div>
          <button id="submitBtn" className="btn" onClick={(event) => legacyCall("submitPayment")} data-i18n="btn_pay">Thanh Toán</button>
        </div>
        <div className="section" style={{ marginTop: "30px" }}>
          <h3 style={{ textAlign: "center" }} data-i18n="history_title">📜 Lịch sử nạp tiền</h3>
          <table className="history-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Account</th>
                <th>Amount (π)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="historyBody">
              <tr>
                <td colSpan={5} style={{ textAlign: "center" }}>🔄 Đang tải...</td>
              </tr>
            </tbody>
          </table>
        </div>
        <br />
        <br />
        <br />
        <br />
      </div>
    </LegacyShell>
  );
}
