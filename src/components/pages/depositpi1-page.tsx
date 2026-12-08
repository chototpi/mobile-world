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
  "https://cdn.jsdelivr.net/npm/stellar-sdk@13.3.0/dist/stellar-sdk.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/stellar-sdk/10.5.0/stellar-sdk.min.js",
  "https://cdn.jsdelivr.net/npm/qrcode/build/qrcode.min.js",
  "/secure/depositpi.js",
  "/secure/lang.js",
];

export default function Depositpi1Page() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <div className="bodyy">
        <h2 style={{ textAlign: "center" }} data-i18n="receive_pi_title">NHẬN PI</h2>
        <p style={{ textAlign: "center" }}>
          UID:
          {' '}
          <span id="username">...</span>
        </p>
        <div id="wallet-box">
          <h3 data-i18n="receive_pi_address">ĐỊA CHỈ NHẬN PI CỦA BẠN</h3>
          <div id="muxed-address" style={{ fontSize: "12px", color: "red" }}></div>
          <button id="btn-copy">📋 Copy</button>
          <br />
          <canvas id="qrcode" style={{ marginTop: "12px" }}></canvas>
          <div id="info"></div>
          <div id="error"></div>
          <hr style={{ marginTop: "12px" }} />
        </div>
        <p style={{ textAlign: "center", fontSize: "12px", color: "red" }}>
          Chú ý:
          {' '}
          <span>
            Địa chỉ Muxed mới ở trên thay thế cho địa chỉ cũ, từ 19h00 ngày 16/02/2026 người dùng TUYỆT ĐỐI không nạp Pi vào ví Muxed cũ để tránh mất tài sản.
          </span>
        </p>
      </div>
    </LegacyShell>
  );
}
