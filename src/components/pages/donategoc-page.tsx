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
      margin: 0px 10px 10px;
      font-weight: 600;
      text-align: center;
      color: #444;
    }

    header img {
      width: 100%;
      height: auto;
      display: block;
    }

    .dev-support {
    display: flex;
    align-items: center;
    gap: 10px;
    justify-content: center;
    flex-wrap: wrap;
    margin: 10px 0;
    }

    .dev-support span {
    font-weight: bold;
    font-size: 15px;
    }

    .dev-support button {
    padding: 2px;
    margin-top: 20px;
    width: 20%;
    font-size: 16px;
    border: none;
    border-radius: 3px;
    background-color: #6898b3;
    color: white;
    cursor: pointer;
    transition: background-color 0.25s ease;
    }

    .dev-support button:hover {
    background-color: #6898b3;
    }`;

const SCRIPTS = [
  "https://sdk.minepi.com/pi-sdk.js",
  "/secure/pisdk.js",
  "/secure/pages/donategoc-1.js",
  "/secure/donate.js",
  "/secure/lang.js",
];

export default function DonategocPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <h2>Donate for Pay Of Pi</h2>
      <br />
      <div className="dev-support">
        <button className="donate-btn" data-amount="2">2 π</button>
        {' '}
        <button className="donate-btn" data-amount="1">1 π</button>
        {' '}
        <button className="donate-btn" data-amount="0.1">0.1 π</button>
        {' '}
        <button className="donate-btn" data-amount="0.2">0.2 π</button>
      </div>
      <hr />
      <h2>Donate for other</h2>
      <div style={{ marginTop: "15px", textAlign: "center" }}>
        <button onClick={(event) => legacyCall("goToDonateLuLut")} style={{ padding: "10px 20px", background: "#6898b3", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" }} data-i18n="donate_lulut">ỦNG HỘ ĐỒNG BÀO LŨ LỤT</button>
      </div>
    </LegacyShell>
  );
}
