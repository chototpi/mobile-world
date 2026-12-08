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

        main {
            padding: 20px;
            max-width: 600px;
            margin: auto;
        }

        input {
            padding: 10px;
            margin: 10px 0;
            width: 100%;
            box-sizing: border-box;
        }

        button {
            display: block;
            padding: 5px 10px;
            width: 100%;
            margin: auto;
            margin-top: 10px;
            background-color: #6898b3;
            color: white;
            font-size: 14px;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            transition: background-color 0.25s ease;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }

        button:hover {
            background-color: #6898b3;
        }

        button:disabled {
            background-color: #6898b3;
            cursor: not-allowed;
            box-shadow: none;
        }

        #log {
            background: #f9f9f9;
            border: 1px solid #ccc;
            padding: 10px;
            margin-top: 20px;
            white-space: pre-wrap;
            border-radius: 5px;
        }

        .status {
            margin-top: 15px;
            font-size: 15px;
            background: #eef;
            padding: 10px;
            border-radius: 5px;
        }

            .history-box {
        margin-top: 25px;
        background: #eef;
        padding: 15px;
        border-radius: 10px;
    }

    .history-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
    }

    .history-table th,
    .history-table td {
        border: 1px solid #ccc;
        padding: 8px;
        text-align: center;
    }

    .status-approved {
        color: green;
        font-weight: bold;
    }

    .status-pending {
        color: orange;
        font-weight: bold;
    }

    .status-rejected {
        color: red;
        font-weight: bold;
    }`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "https://sdk.minepi.com/pi-ads.js",
  "/secure/pages/earnpi-1.js",
  "/secure/lang.js",
  "/secure/earnpi.js",
];

export default function EarnpiPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="bodyy">
        <h2 style={{ textAlign: "center" }} data-i18n="vitot">Pay Of Pi</h2>
        <h2 style={{ textAlign: "center" }} data-i18n="earnpi_title">💸 Kiếm Pi mỗi ngày 💸</h2>
        <button onClick={(event) => legacyCall("checkIn")} data-i18n="checkin">✅ Điểm danh hàng ngày</button>
        {' '}
        <button onClick={(event) => legacyCall("watchAd")} data-i18n="watchuad">📺 Xem quảng cáo nhận Pi (tạm dừng)</button>
        <div className="status">
          <p style={{ textAlign: "center" }}>
            <strong data-i18n="tttk">Thông tin tài khoản</strong>
          </p>
          👤
          {' '}
          <span data-i18n="username_label">Username</span>
          :
          {' '}
          <span id="username">...</span>
          <br />
          🧮
          {' '}
          <span data-i18n="total_points">Tổng điểm</span>
          :
          {' '}
          <span id="points">0</span>
          <br />
          💰
          {' '}
          <span data-i18n="rewarded_pi">Pi được thưởng</span>
          :
          {' '}
          <span id="pi">0</span>
          {' '}
          π
          <br />
          💸
          {' '}
          <span data-i18n="pending_pi">Pi chờ Yêu cầu Pi Mainnet</span>
          :
          {' '}
          <span id="withdrawn">0</span>
          {' '}
          π
          <br />
          <button onClick={(event) => legacyCall("goToClaim")} data-i18n="btn_claim_pi">📤 Yêu cầu Pi Mainnet</button>
        </div>
        <button onClick={(event) => legacyCall("goToWithdraw")} data-i18n="btn_withdraw_earnpi">💳 Rút Pi</button>
        <div id="log"></div>
        <div className="history-box">
          <h3 style={{ textAlign: "center" }} data-i18n="history_title_earnpi">Lịch sử yêu cầu Pi Mainnet</h3>
          <table className="history-table">
            <thead>
              <tr>
                <th data-i18n="date">Ngày gửi</th>
                <th data-i18n="amount">Số Pi</th>
                <th data-i18n="status">Trạng thái</th>
              </tr>
            </thead>
            <tbody id="claim-history">
              <tr>
                <td colSpan={3} data-i18n="loadingpi">⏳ Đang tải...</td>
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
