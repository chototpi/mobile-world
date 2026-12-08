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
    
    h2 {
      margin: 20px 10px 10px;
      font-weight: 600;
      text-align: center;
      color: #444;
    }

        .wallet-box {
       width: 100%;
        max-width: 500px;
        background: #fff;
        border: 1px solid #e0e6ed;
        padding: 16px;
        border-radius: 10px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        box-sizing: border-box;
        margin-left: auto;
        margin-right: auto;
    }
    .wallet-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .wallet-balance {
      font-size: 26px;
      font-weight: bold;
      margin-top: 10px;
    }
    .wallet-actions {
      display: flex;
      margin-top: 20px;
      gap: 10px;
    }
    .action-btn {
      flex: 1;
      padding: 12px;
      border-radius: 10px;
      border: none;
      font-size: 12px;
      font-weight: bold;
      cursor: pointer;
    }
    .action-deposit {
      background: #2962ff;
      color: #fff;
    }
    .action-withdraw {
      background: #eee;
    }
    .action-buypi {
  background: #eee;
  position: relative; /* 👈 Thêm dòng này */
}
.new-badge {
  position: absolute;
  top: -8px;
  right: -4px;
  background: #ff3b3b;
  color: #fff;
  font-size: 9px;
  font-weight: bold;
  padding: 2px 5px;
  border-radius: 10px;
  box-shadow: 0 0 5px rgba(255,0,0,0.4);
  animation: pulse 1.2s infinite alternate;
}

@keyframes pulse {
  from { transform: scale(1); opacity: 1; }
  to { transform: scale(1.2); opacity: 0.7; }
}
    .action-history {
      background: #eee;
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
        margin: 12px auto 0;
        font-size: 12px;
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
  "/secure/pages/assets-1.js",
  "/secure/pages/assets-2.js",
  "/secure/pages/assets-3.js",
  "/secure/lang.js",
];

export default function AssetsPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="bodyy">
        <h2 data-i18n="personal_assets">TÀI SẢN CỦA BẠN</h2>
        <div className="wallet-box">
          <div className="wallet-header">
            <span data-i18n="total_balance">Tổng số dư (π):</span>
            {' '}
            <span>👁️</span>
          </div>
          <div id="loginBox" style={{ textAlign: "center", display: "none" }}>
            <button onClick={(event) => legacyCall("signIn")} data-i18n="login" style={{ margin: "10px 0px 0px", padding: "8px 30px", fontSize: "14px", fontWeight: "600", color: "#fff", background: "#84c8e8", border: "none", borderRadius: "12px", cursor: "pointer", boxShadow: "0 4px 12px #84c8e8", transition: "all 0.25s ease" }}>Login with Pi</button>
          </div>
          <div id="balanceBox" className="wallet-balance" style={{ display: "none" }}>0.0</div>
          <div className="wallet-actions">
            <button className="action-btn action-deposit" onClick={(event) => legacyCall("goDeposit")} data-i18n="wallet_deposit">Nạp Pi</button>
            {' '}
            <button className="action-btn action-withdraw" onClick={(event) => legacyCall("goWithdraw")} data-i18n="wallet_sendpi">Gửi Pi</button>
            {' '}
            <button className="action-btn action-buypi" onClick={(event) => legacyCall("goBuypi")}>
              <span data-i18n="wallet_buypi">Mua π</span>
              {' '}
              <span className="new-badge" data-i18n="wallet_new_badge">Mới</span>
            </button>
            {' '}
            <button className="action-btn action-history" onClick={(event) => legacyCall("goHistory")} data-i18n="wallet_history">Lịch sử</button>
          </div>
        </div>
        <div className="history-table">
          <h3 style={{ padding: "20px" }} data-i18n="balance_fluctuations">BIẾN ĐỘNG SỐ DƯ</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th>Time</th>
                <th>Amount (π)</th>
                <th>Balance</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody id="historyBody">
              <tr>
                <td colSpan={4} style={{ textAlign: "center" }}>Đang tải...</td>
              </tr>
            </tbody>
          </table>
        </div>
        <br />
        <br />
        <br />
        <br />
        <br />
      </div>
    </LegacyShell>
  );
}
