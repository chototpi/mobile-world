'use client';

import LegacyShell, { legacyCall } from '@/components/legacy-shell';

const STYLES = String.raw`body { font-family: sans-serif; padding: 20px; }
    input { width: 400px; padding: 8px; border: 1px solid #ccc; border-radius: 4px; }
    button { padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
    button:hover { background-color: #0056b3; }
    #result { margin-top: 20px; padding: 10px; border: 1px solid #eee; border-radius: 4px; white-space: pre-wrap; }
    .success { color: green; }
    .warning { color: orange; }
    .error { color: red; }`;

const SCRIPTS = [
  "https://cdnjs.cloudflare.com/ajax/libs/stellar-sdk/10.0.0/stellar-sdk.min.js",
  "/secure/pages/checkwl-1.js",
];

export default function CheckwlPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS}>
      <h3>Check ví Pi (M/G)</h3>
      <input id="address" placeholder="Nhập ví M hoặc G" />
      {' '}
      <button onClick={(event) => legacyCall("checkWallet")}>Check</button>
      <pre id="result"></pre>
    </LegacyShell>
  );
}
