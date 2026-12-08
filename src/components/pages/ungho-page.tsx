'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
            font-family: Arial, sans-serif;
            padding: 20px;
            text-align: center;
        }

        h2 {
            color: #5a2d82;
        }

        .donate-box {
            margin: 20px auto;
            padding: 20px;
            border: 1px solid #ddd;
            border-radius: 10px;
            width: 300px;
        }

        input[type="number"] {
            width: 100%;
            padding: 10px;
            font-size: 16px;
            margin-bottom: 15px;
            border-radius: 5px;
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
        }`;

const SCRIPTS = [
  "/secure/pages/ungho-1.js",
  "/secure/lang.js",
];

export default function UnghoPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <h2>🙏 Donate</h2>
      <p>Thank you for supporting us</p>
      <div className="donate-box">
        <input type="number" id="donateAmount" placeholder="Enter Pi amount (e.g., 1)" step="0.01" min="0.1" />
        {' '}
        <button className="btn" onClick={(event) => legacyCall("submitDonation")}>Submit</button>
      </div>
      <div className="sponsors">
        <h3>Sponsors</h3>
        <div id="sponsorList">
          <div className="sponsor-item">
            @lucifer650626
            {' '}
            <span>0.1π</span>
            <br />
            <small>2025-03-03 04:09:47</small>
          </div>
          <div className="sponsor-item">
            @chat2532Aaa
            {' '}
            <span>10π</span>
            <br />
            <small>2025-03-02 22:26:07</small>
          </div>
          <div className="sponsor-item">
            @dtod333
            {' '}
            <span>0.1π</span>
            <br />
            <small>2025-03-02 14:26:47</small>
          </div>
        </div>
      </div>
    </LegacyShell>
  );
}
