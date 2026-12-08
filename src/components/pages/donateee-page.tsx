'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      margin: 0;
      padding-bottom: 80px; /* Để chừa khoảng cho footer cố định */
      font-family: 'Segoe UI', sans-serif;
      background: #f0f2f5;
    }

    .bodyy {
      padding: 20px;
    }

    h2, h3 {
      margin: 10;
      font-weight: 600;
      text-align: center;
      color: #444;
    }

    header img {
      width: 100%;
      height: auto;
      display: block;
    }

    .donate-box {
            margin: 20px auto;
            padding: 20px;
            border: 1px solid #ddd;
            border-radius: 10px;
            width: 300px;
        }

        input {
            width: 92%;
            padding: 12px;
            font-size: 16px;
            margin-bottom: 15px;
            border-radius: 8px;
            border: 1px solid #ccc;
        }

        .btn {
            background: #7b2cbf;
            color: #fff;
            border: none;
            padding: 12px;
            width: 100%;
            border-radius: 8px;
            cursor: pointer;
            font-size: 16px;
        }

        .btn:hover {
            background: #5a189a;
        }

        .sponsors {
            margin-top: 30px;
            text-align: left;
        }

        .sponsor-item {
            padding: 10px 0;
            border-bottom: 1px solid #eee;
        }

        .sponsor-item span {
            float: right;
            color: #5a2d82;
            font-weight: bold;
        }

.sponsor-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid #eee;
    font-size: 14px;
  }
  .sponsor-username {
    font-weight: 500;
    color: #333;
  }
  .sponsor-time {
    flex: 1;
    text-align: center;
    font-size: 12px;
    color: #888;
  }
  .sponsor-amount {
    font-weight: bold;
    color: #333;
  }`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "/secure/pisdk.js",
  "/secure/pages/donateee-1.js",
  "/secure/pages/donateee-2.js",
  "/secure/lang.js",
];

export default function DonateeePage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="bodyy">
        <h2 data-i18n="donate" style={{ textTransform: "uppercase" }}>DONATE</h2>
        <div className="donate-box">
          <p style={{ textAlign: "center" }} data-i18n="donate_note">
            Bằng cách gửi một số Pi của bạn cho chúng tôi, bạn đang hỗ trợ cho hệ sinh thái Pay Of Pi có thêm chi phí duy trì máy chủ và hoạt động của hệ sinh thái.
          </p>
          <input type="number" id="donateAmount" placeholder="Nhập số π" data-i18n-placeholder="donate_amount" step="0.01" min="0.01" />
          {' '}
          <button className="btn" onClick={(event) => legacyCall("submitDonation")} data-i18n="donate">DONATE</button>
          <h3 id="totalDonate" style={{ display: "none" }}>Tổng số Pi: 0π</h3>
        </div>
        <div className="sponsors">
          <h3 data-i18n="donate_history">DANH SÁCH ỦNG HỘ</h3>
          <div id="sponsorList"></div>
        </div>
      </div>
    </LegacyShell>
  );
}
