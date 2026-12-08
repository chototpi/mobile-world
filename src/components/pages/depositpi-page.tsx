'use client';

import LegacyShell, { reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      margin: 0;
      padding-bottom: 80px;
      font-family: 'Segoe UI', sans-serif;
      background: #f0f2f5;
    }
    header img { width:100%; display:block; }
    .bodyy { padding: 20px; }
    #wallet-box {
      background: #fff;
      padding: 10px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      max-width: 720px;
      margin: 10px auto;
      text-align: center;
    }
    #muxed-address { word-break: break-all; font-size: 14px; padding: 8px; font-weight:600; color:#111; margin-top:8px; }
    #info { color:#666; margin-top:8px; font-size:0.95rem; }
    #error { color: #b00020; margin-top:8px; font-weight:600; }
    #footer { position: fixed; bottom: 0; left:0; right:0; }
    pre.debug { background:#222; color:#bada55; padding:10px; overflow:auto; max-height:200px; }`;

const SCRIPTS = [
  "/stellar-sdk/13.3.0/stellar-sdk.min.js",
  "/QR/qrcode.min.js",
  "/secure/depositpi.js",
  "/secure/lang.js",
];

export default function DepositpiPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="bodyy">
        <h2 style={{ textAlign: "center", display: "none" }} data-i18n="receive_pi_title">NẠP PI</h2>
        <br />
        <h2 style={{ textAlign: "center" }} data-i18n="receive_pi_address">ĐỊA CHỈ NẠP PI</h2>
        <p style={{ textAlign: "center", display: "none" }}>
          UID:
          {' '}
          <span id="username">...</span>
        </p>
        <br />
        <div id="wallet-box">
          <div id="muxed-address">Đang tạo...</div>
          <button style={{ background: "#6898b3", color: "white", border: "none", padding: "3px 9px", borderRadius: "5px", cursor: "pointer" }} id="btn-copy">📋 Copy</button>
          <br />
          <br />
          <canvas id="qrcode" style={{ marginTop: "12px" }}></canvas>
          <br />
          <br />
          <div id="info"></div>
          <div id="error"></div>
          <hr style={{ marginTop: "12px" }} />
        </div>
      </div>
    </LegacyShell>
  );
}
