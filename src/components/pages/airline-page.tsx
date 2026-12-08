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
    
    .price-info {
        text-align: center;
        margin-top: 15px;
        color: #007f00;
        font-weight: bold;
    }

    .btn {
        margin-top: 20px;
        width: 100%;
        padding: 12px;
        font-size: 16px;
        font-weight: bold;
        background: linear-gradient(to right, #ffce00, #ffd633);
        border: none;
        border-radius: 8px;
        cursor: pointer;
    }

    .btn:hover {
        background: linear-gradient(to right, #ffd633, #fff066);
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
  "/secure/pisdk314.js",
  "/secure/pages/airline-1.js",
  "/secure/pages/airline-2.js",
  "/secure/lang.js",
  "/secure/otherpayment.js",
];

export default function AirlinePage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="bodyy">
        <div className="section">
          <h2 data-i18n="airline_payment_title">Thanh Toán Vé Máy Bay</h2>
          <p style={{ textAlign: "center" }}>
            <span data-i18n="greeting_user">Xin chào</span>
            {' '}
            <span id="username"></span>
            <span id="username-display"></span>
          </p>
          <div id="pi-price" data-i18n="loading_price" style={{ textAlign: "center", marginBottom: "10px" }}>🔄 Đang lấy giá Pi...</div>
          <div id="countdown" className="countdown" data-i18n="countdown_update">⏳ Cập nhật giá sau: 10 giây</div>
          <label data-i18n="label_fullname">Họ và tên:</label>
          {' '}
          <input type="text" id="fullname" data-i18n-placeholder="placeholder_fullname" placeholder="VD: Nguyễn Văn A" />
          {' '}
          <label data-i18n="label_phone">Số điện thoại:</label>
          {' '}
          <input type="tel" id="phone" data-i18n-placeholder="placeholder_phone" placeholder="VD: 0912345678" required />
          {' '}
          <label data-i18n="label_customer_code">Mã đặt chỗ:</label>
          {' '}
          <input type="text" id="customerCode" data-i18n-placeholder="placeholder_customer_code" placeholder="VD: VN01234" required />
          {' '}
          <label data-i18n="label_address">Địa chỉ cụ thể:</label>
          {' '}
          <input type="text" id="address" data-i18n-placeholder="placeholder_address" placeholder="VD: Số nhà 123 Đường X, Phường A, Tỉnh B" />
          {' '}
          <label data-i18n="label_invoice">Tải hóa đơn hoặc phiếu thu:</label>
          {' '}
          <input type="file" id="invoiceFile" accept="image/*,application/pdf" required />
          {' '}
          <label data-i18n="label_amount">Số tiền thanh toán (VNĐ):</label>
          {' '}
          <input type="number" id="amount" data-i18n-placeholder="placeholder_amount" placeholder="VD: 250000" />
          <div className="price-info">
            <span data-i18n="pi_payment_amount">Số Pi cần thanh toán:</span>
            {' '}
            <span id="pi-amount">...</span>
          </div>
          <button className="btn" onClick={(event) => legacyCall("submitPayment")} data-i18n="btn_pay">Thanh Toán</button>
        </div>
        <div className="section" style={{ marginTop: "20px" }}>
          <h3 style={{ textAlign: "center" }} data-i18n="history_title">📜 Lịch sử thanh toán</h3>
          <table className="history-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Code</th>
                <th>VNĐ</th>
                <th>Pi</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="historyBody">
              <tr>
                <td colSpan={5} style={{ textAlign: "center" }} data-i18n="history_loading">🔄 Đang tải...</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <br />
      <br />
      <br />
      <br />
    </LegacyShell>
  );
}
