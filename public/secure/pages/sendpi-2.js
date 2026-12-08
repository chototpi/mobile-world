  let html5QrCode;

  // --------------------------
  // KIỂM TRA ĐỊNH DẠNG VÍ PI
  // --------------------------
  function isValidPiAddress(addr) {
    if (!addr) return false;

    // G-address (56 ký tự)
    if (/^G[A-Z0-9]{55}$/.test(addr)) return true;

    // M-address (muxed), thường 69–80 ký tự, Base32
    if (/^M[A-Z2-7]{68,79}$/.test(addr)) return true;

    return false;
  }

  // --------------------------
  // PHÂN TÍCH QR VÍ PI
  // --------------------------
  function parseWalletQR(input) {
    try {
      input = input.trim();

      // Trường hợp 1: URL dạng Pi Wallet
      if (input.startsWith("http")) {
        const url = new URL(input);

        if (url.hostname === "wallet.pinet.com") {
          const addr = url.searchParams.get("publicKey");
          if (isValidPiAddress(addr)) return addr;
        }
      }

      // Trường hợp 2: Chuỗi trực tiếp
      if (isValidPiAddress(input)) {
        return input;
      }

      return null; // không hỗ trợ
    } catch (e) {
      return null;
    }
  }

  // --------------------------
  // MỞ CAMERA QUÉT QR
  // --------------------------
  function scanQR() {
    document.getElementById("qr-scanner").style.display = "block";

    html5QrCode = new Html5Qrcode("reader");
    html5QrCode.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: 250 },
      (decodedText) => {
        const wallet = parseWalletQR(decodedText);

        if (!wallet) {
          alert("QR này không hợp lệ.");
          return;
        }

        document.getElementById("wallet").value = wallet;
        closeScanner();
      },
      () => {}
    ).catch((err) => {
      alert("Không thể mở camera: " + err);
      closeScanner();
    });
  }

  // --------------------------
  // QUÉT TỪ ẢNH QR
  // --------------------------
  function scanImage(event) {
    const file = event.target.files[0];
    if (!file) return;

    const html5Qr = new Html5Qrcode("reader-temp");

    html5Qr.scanFile(file, true)
      .then((decodedText) => {
        const wallet = parseWalletQR(decodedText);

        if (!wallet) {
          alert("❌ QR này không phải ví Pi hợp lệ (G-address hoặc M-address).");
          return;
        }

        document.getElementById("wallet").value = wallet;
        closeScanner();
      })
      .catch(() => {
        alert("❌ Không thể đọc mã QR từ hình ảnh.");
      });
  }

  // --------------------------
  // ĐÓNG CAMERA
  // --------------------------
  function closeScanner() {
    if (html5QrCode) {
      html5QrCode.stop().catch(() => {});
    }
    document.getElementById("qr-scanner").style.display = "none";
  }
