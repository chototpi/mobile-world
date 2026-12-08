'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      font-family: Arial, sans-serif;
      margin: 0;
      padding: 0;
      background: #f9f9f9;
      color: #333;
    }

    .bodyy {
      font-family: Arial;
      padding: 10px;
      max-width: 500px;
      margin: auto;
    }

    input {
      padding: 10px;
      margin: 10px 0px;
      width: 100%;
      box-sizing: border-box;
    }

    button {
      display: block;
      padding: 8px 12px;
      width: 100%;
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

    .info {
      background: #eef;
      padding: 10px;
      margin-top: 10px;
      border-radius: 6px;
    }

    #log {
      white-space: pre-wrap;
      word-break: break-word;
      overflow-wrap: break-word;
      background: #f9f9f9;
      padding: 10px;
      border: 1px solid #ccc;
      border-radius: 6px;
      margin-top: 20px;
    }

    #history {
      margin-top: 30px;
      background: #f1f1f1;
      padding: 10px;
      border-radius: 6px;
      border: 1px solid #ccc;
    }

    .tx-item {
      margin-bottom: 10px;
      font-size: 14px;
    }

    .tx-item span {
      display: block;
      word-break: break-word;
    }`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "https://sdk.minepi.com/pi-ads.js",
  "/secure/pisdk.js",
  "/secure/lang.js",
  "/secure/rutpi.js",
];

export default function RutpiPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <h2 style={{ textAlign: "center" }} data-i18n="withdraw_title_rutpi">💸 Rút Pi thưởng 💸</h2>
      <div className="bodyy">
        <div className="info">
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
          💰
          {' '}
          <span data-i18n="available_balance">Số dư khả dụng</span>
          :
          {' '}
          <span id="available-pi">0.0000</span>
          {' '}
          π
          <br />
          💸
          {' '}
          <span data-i18n="withdrawn_pi">Pi đã rút</span>
          :
          {' '}
          <span id="withdrawn-pi">0.0000</span>
          {' '}
          π
        </div>
        <br />
        <label data-i18n="input_withdraw_amount_rutpi">Nhập số Pi muốn rút (min 0.1π/ max 3.14π):</label>
        {' '}
        <input type="number" id="amount" placeholder="Ex: 0.314" step="0.0001" min="0.1" />
        {' '}
        <label data-i18n="input_wallet_address">Địa chỉ ví nhận π:</label>
        {' '}
        <input type="text" id="wallet" placeholder="G..." />
        {' '}
        <button onClick={(event) => legacyCall("withdraw")} data-i18n="btn_claim">💳 CLAIM</button>
        <div id="log"></div>
        <div id="history">
          <a style={{ color: "red", fontStyle: "italic" }} data-i18n="withdraw_notice1">Lưu ý: Để tránh spam và gian lận việc rút Pi được thực hiện trên testnet.</a>
          {' '}
          <a href="/claimpi" style={{ color: "red", fontStyle: "italic" }} data-i18n="withdraw_notice2">Sau khi bạn gửi Yêu cầu Pi Mainnet,</a>
          {' '}
          <a style={{ color: "red", fontStyle: "italic" }} data-i18n="withdraw_notice3">Pay Of Pi sẽ thực hiện chuyển số Pi Mainnet cho những người chơi trung thực.</a>
          <h4 style={{ textAlign: "center" }} data-i18n="withdraw_history">Lịch sử rút Pi</h4>
          <div id="tx-history"></div>
          <button id="load-more" onClick={(event) => legacyCall("loadMoreHistory")} data-i18n="load_more">⬇️ Xem thêm</button>
        </div>
        <br />
        <br />
        <br />
        <br />
        <br />
        <br />
      </div>
    </LegacyShell>
  );
}
