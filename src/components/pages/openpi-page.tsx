'use client';

import LegacyShell, { legacyCall } from '@/components/legacy-shell';

const STYLES = String.raw`body{
    margin:20px;
    background:#f7f9fc;
    font-family:Arial,sans-serif;
    display:flex;
    justify-content:center;
    align-items:center;
    height:100vh;
}

.card{
    width:90%;
    max-width:420px;
    background:#fff;
    padding:30px;
    border-radius:12px;
    box-shadow:0 4px 16px rgba(0,0,0,.15);
    text-align:center;
}

img{
    width:90px;
    margin-bottom:20px;
}

h2{
    margin:10px 0;
}

p{
    color:#666;
    line-height:1.6;
}

button{
    margin-top:20px;
    width:100%;
    padding:14px;
    border:none;
    border-radius:8px;
    background:#6b4eff;
    color:#fff;
    font-size:16px;
    cursor:pointer;
}

button:hover{
    opacity:.9;
}

.small{
    margin-top:18px;
    font-size:14px;
}

.small a{
    color:#6b4eff;
    text-decoration:none;
}`;

const SCRIPTS = [
  "/secure/pages/openpi-1.js",
];

export default function OpenpiPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS}>
      <div className="card">
        <img src="/image/favicon.png" alt="Pay Of Pi" />
        <h2>Open Pay Of Pi</h2>
        <p>
          To continue, open this page in
          {' '}
          <b>Pi Browser</b>
          .
        </p>
        <button onClick={(event) => legacyCall("openPi")}>🚀 Open in Pi Browser</button>
        <div className="small">
          <a href="https://payofpi.click/account.html">Continue on Website</a>
        </div>
      </div>
    </LegacyShell>
  );
}
