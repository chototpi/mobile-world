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
    }

/* POPUP CAMERA (sửa) */
#qrPopup {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.95);
  z-index: 9999;
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;   /* bắt đầu từ trên để dễ canh bằng padding-top */
  padding-top: 110px;             /* <-- đẩy nội dung xuống để nhìn thoáng, tăng để đưa vùng quét lên cao hơn */
  box-sizing: border-box;
  overflow: hidden;
}

/* Canvas / video nền */
#qrPopup canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;                 /* phủ toàn màn hình nhưng không dịch bằng negative top */
  object-fit: cover;
  z-index: 1;
}

/* Khung quét (scan-region) nằm trên canvas, căn giữa */
.scan-region {
  width: 330px;
  height: 330px;
  border: 2px solid #00ff00;
  border-radius: 16px;
  position: relative;
  z-index: 3;                    /* trên canvas */
  box-shadow: 0 0 0 9999px rgba(0,0,0,0.6); /* tối mờ background */
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Nếu muốn đưa vùng quét lên cao hơn nữa, tăng negative translateY */
.scan-region.shift-up {
  transform: translateY(-200px); /* tăng số âm để đẩy lên cao */
}

/* Controls ở dưới nhưng đảm bảo không bị canvas che */
.scan-controls {
  position: absolute;
  bottom: 12px;
  left: 0;
  right: 0;
  z-index: 4;
  display: flex;
  justify-content: center;
  gap: 5px;
  padding: 0 10px;
  box-sizing: border-box;
}

.qrbtn { width: 38%; margin: 10px 10px 0 10px; background: #6c5ce7; color: #fff; padding: 8px; border: none; border-radius: 12px; cursor: pointer; font-size: 14px; font-weight: 600; margin-bottom: 110px; transition: 0.2s; }
.qrbtn:active { transform: scale(0.98); }
.qrbtn.close { background: #6c5ce7; margin-top: 10px; }

/* Bao ngoài để căn giữa */
.qr-wrapper {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 25px;
}

/* Nút */
.qr-btn {
    display: flex;
    flex-direction: column; /* ảnh trên, chữ dưới */
    align-items: center;
    background: #fff;
    border: none;
    cursor: pointer;
}

/* Ảnh */
.qr-btn img {
    width: 90px;   /* bạn đổi tùy ý */
    height: 90px;
    margin-bottom: 10px; 
    transition: 0.2s;
}

/* Chữ */
.qr-btn span {
    font-size: 18px;
    color: #333;
}

/* Hiệu ứng hover */
.qr-btn:hover img {
    transform: scale(1.1);
}

/* Overlay mờ */
#countdownOverlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

/* Hộp popup */
#countdownBox {
  background: white;
  padding: 22px;
  width: 85%;
  max-width: 420px;
  border-radius: 14px;
  box-shadow: 0 4px 25px rgba(0,0,0,0.35);
  text-align: center;
  animation: fadeIn 0.2s ease-out;
}

#countdownTimer {
  font-size: 28px;
  font-weight: bold;
  color: #6a5acd;
  margin-top: 10px;
}

#countdownClose {
  margin-top: 18px;
  padding: 10px 18px;
  border: none;
  border-radius: 8px;
  background: #6a5acd;
  color: white;
  font-size: 15px;
  cursor: pointer;
}

@keyframes fadeIn {
  from { transform: scale(0.9); opacity: 0; }
  to   { transform: scale(1); opacity: 1; }
}`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "/secure/signin.js?v=20112026",
  "/QR/jsQR.js",
  "/secure/pages/qrpay-1.js",
  "/secure/pages/qrpay-2.js",
  "/secure/pages/qrpay-3.js",
  "/secure/pages/qrpay-4.js",
  "/secure/lang.js",
  "/secure/pages/qrpay-5.js",
  "/secure/qrpay.js?v=20261126",
];

export default function QrpayPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <div id="imageModal" style={{ display: "none", position: "fixed", top: "0", left: "0", width: "100%", height: "100%", background: "rgba(0,0,0,0.8)", textAlign: "center", zIndex: "9999" }}>
        <span onClick={(event) => legacyCall("closeImage")} style={{ color: "red", position: "absolute", top: "35px", right: "50px", fontSize: "30px", cursor: "pointer" }}>×</span>
        {' '}
        <img id="modalImg" style={{ maxWidth: "90%", maxHeight: "90%", marginTop: "40px" }} />
      </div>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="bodyy">
        <div className="section">
          <h2 data-i18n="service_qr">QR Payment</h2>
          <div id="loginBox" style={{ textAlign: "center", display: "none" }}>
            <button onClick={(event) => legacyCall("signIn")} data-i18n="unverified" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "10px", padding: "8px 30px", fontSize: "14px", fontWeight: "600", color: "#fff", background: "#84c8e8", border: "none", borderRadius: "12px", cursor: "pointer", boxShadow: "0 4px 12px #84c8e8", transition: "all 0.25s ease" }}>Login with Pi</button>
          </div>
          <p id="userBox" style={{ textAlign: "center", display: "none" }}>
            <span data-i18n="greeting_user">Xin chào</span>
            {' '}
            <span id="username"></span>
          </p>
          <div id="pi-price" style={{ textAlign: "center", marginBottom: "10px" }} data-i18n="loading_price">🔄 Đang lấy giá Pi...</div>
          <div id="countdown" className="countdown" data-i18n="countdown_update">⏳ Cập nhật giá sau:</div>
          <div className="qr-wrapper">
            <button className="qr-btn" onClick={(event) => legacyCall("openScanner")}>
              <span data-i18n="scan_qrcode" style={{ marginBottom: "10px" }}>Quét Mã QR</span>
              {' '}
              <img src="/image/qrcode.png" alt="QR Scan" />
            </button>
          </div>
          <div id="receiverInfo">
            <div style={{ display: "flex", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", flex: "1" }}>
                <label data-i18n="label_bank">Ngân hàng:</label>
                {' '}
                <input id="bank" readOnly />
              </div>
              <div style={{ display: "flex", flexDirection: "column", flex: "1" }}>
                <label data-i18n="label_account_number">Số tài khoản:</label>
                {' '}
                <input id="accountNumber" readOnly />
              </div>
            </div>
          </div>
          <label style={{ display: "none" }}>Tên người nhận (nếu có):</label>
          {' '}
          <input id="fullname" style={{ display: "none" }} placeholder="Tên chủ tài khoản" readOnly />
          {' '}
          <label style={{ display: "none" }}>Nội dung (Raw):</label>
          {' '}
          <input id="raw" style={{ fontSize: "12px", color: "#999", display: "none" }} readOnly />
          {' '}
          <label htmlFor="amount" data-i18n="buypi_amount_vnd">Số tiền (VNĐ):</label>
          {' '}
          <input type="number" id="amount" placeholder="VD: 200000" data-i18n-placeholder="placeholder_deposit_amount" min="20000" max="10000000" required />
          <div className="price-info">
            <span data-i18n="pi_payment_amount">Số Pi cần thanh toán:</span>
            {' '}
            <span id="pi-amount">...</span>
          </div>
          <div style={{ textAlign: "center", color: "#888", marginTop: "6px" }}>
            <span data-i18n="payos_fee_pi">(Chưa có phí API D.vu chuyển tiền nhanh)</span>
          </div>
          <button id="submitBtn" className="btn" onClick={(event) => legacyCall("submitPayment")} data-i18n="btn_pay">Thanh Toán</button>
        </div>
        <div className="section" style={{ marginTop: "30px" }}>
          <h3 style={{ textAlign: "center" }} data-i18n="history_title">📜 Lịch sử nạp tiền</h3>
          <table className="history-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Amount (π)</th>
                <th>Status</th>
                <th>Bill</th>
              </tr>
            </thead>
            <tbody id="historyBody">
              <tr>
                <td colSpan={4} style={{ textAlign: "center" }}>🔄 Đang tải...</td>
              </tr>
            </tbody>
          </table>
        </div>
        <br />
        <br />
        <br />
        <br />
      </div>
      <div id="statusModal" style={{ display: "none", position: "fixed", top: "0", left: "0", width: "100%", height: "100%", background: "rgba(0,0,0,0.6)", zIndex: "999", justifyContent: "center", alignItems: "center" }}>
        <div id="statusBox" style={{ background: "#fff", padding: "20px", borderRadius: "8px", textAlign: "center", maxWidth: "320px", width: "90%" }}>
          <h3 id="statusTitle"></h3>
          <div id="statusMessage"></div>
        </div>
      </div>
      <div id="qrPopup">
        <div className="scan-region"></div>
        <canvas id="canvas"></canvas>
        <div className="scan-controls">
          <button className="qrbtn close" onClick={() => document.getElementById("qr-file-input")?.click()} data-i18n="btn_imageqr">Tải ảnh QR</button>
          {' '}
          <input type="file" id="qr-file-input" accept="image/*" style={{ display: "none" }} onChange={(event) => legacyCall("scanImage", event)} />
          {' '}
          <button className="qrbtn close" onClick={(event) => legacyCall("closeScanner")} data-i18n="btn_close">Đóng</button>
        </div>
      </div>
    </LegacyShell>
  );
}
