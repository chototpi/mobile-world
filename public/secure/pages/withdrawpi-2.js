  let html5QrCode;

  function scanQR() {
    document.getElementById("qr-scanner").style.display = "block";

    html5QrCode = new Html5Qrcode("reader");
    html5QrCode.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: 250 },
      (decodedText) => {
        document.getElementById("wallet").value = decodedText;
        closeScanner();
      },
      (errorMessage) => {
        // console.log("Không đọc được:", errorMessage);
      }
    ).catch((err) => {
      alert("Không thể mở camera: " + err);
      closeScanner();
    });
  }

  function closeScanner() {
    if (html5QrCode) {
      html5QrCode.stop().catch(() => {});
    }
    document.getElementById("qr-scanner").style.display = "none";
  }
