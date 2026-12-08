'use client';

import LegacyShell, { legacyCall } from '@/components/legacy-shell';

const STYLES = String.raw`body {
    font-family: Arial, sans-serif;
    background: #111;
    color: #fff;
    margin: 0;
    overflow: hidden;
  }

  .container {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20px;
    height: 100vh;
    box-sizing: border-box;
  }

  /* Vùng xem ảnh chính */
  .image-viewer {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    max-width: 600px;
    height: auto;
    background: #000;
    border-radius: 10px;
    overflow: hidden;
  }

  .image-viewer img {
    max-width: 100%;
    max-height: 100%;
    border-radius: 10px;
    object-fit: contain;
    transition: opacity 0.3s, transform 0.3s;
  }

  /* Mũi tên điều hướng */
  .arrow {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    font-size: 32px;
    background: rgba(0,0,0,0.4);
    border: none;
    color: #fff;
    padding: 8px 15px;
    border-radius: 50%;
    cursor: pointer;
    transition: background 0.2s;
    user-select: none;
  }

  .arrow:hover { background: rgba(255,255,255,0.2); }
  .arrow.left { left: 10px; }
  .arrow.right { right: 10px; }

  /* Nút đóng popup */
  .close-btn {
    position: absolute;
    top: 15px;
    right: 20px;
    font-size: 26px;
    color: white;
    cursor: pointer;
    background: rgba(0,0,0,0.4);
    border: none;
    border-radius: 50%;
    padding: 4px 10px;
  }

  /* Vùng hiển thị thông tin */
  .info-box {
    margin-top: 20px;
    background: #222;
    border-radius: 8px;
    padding: 15px;
    width: 90%;
    max-width: 600px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.5);
  }

  .info-item {
    margin-bottom: 10px;
    border-bottom: 1px solid #444;
    padding-bottom: 5px;
  }

  .info-item strong {
    color: #bbb;
  }

  /* Nút duyệt */
  .actions {
    margin-top: 20px;
    text-align: center;
  }

  .approve, .reject, .back-btn {
    border: none;
    padding: 5px 8px;
    cursor: pointer;
    border-radius: 6px;
    font-size: 14px;
    color: white;
    margin: 5px;
  }

  .approve { background: #4CAF50; }
  .reject { background: #f44336; }
  .back-btn { background: #2196F3; }

  .bottom-bar {
    position: fixed;
    bottom: 10px;
    text-align: center;
    width: 100%;
  }`;

const SCRIPTS = [
  "/secure/pages/popup-kyc-1.js",
];

export default function PopupKycPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS}>
      <button className="close-btn" onClick={(event) => legacyCall("closePopup")}>✖</button>
      <div className="container">
        <div className="image-viewer">
          <button className="arrow left" id="prevBtn" onClick={(event) => legacyCall("changeImage", -1)}>←</button>
          {' '}
          <img id="kycImage" alt="KYC image" />
          {' '}
          <button className="arrow right" id="nextBtn" onClick={(event) => legacyCall("changeImage", 1)}>→</button>
        </div>
        <div className="info-box" id="kyc-detail"></div>
        <div className="actions">
          <button className="back-btn" onClick={(event) => legacyCall("goBackAdmin")}>⬅️ Quay lại</button>
          {' '}
          <button className="reject" id="rejectBtn">❌ Từ chối</button>
          {' '}
          <button className="approve" id="approveBtn">✅ Duyệt</button>
        </div>
      </div>
    </LegacyShell>
  );
}
