// ====== Biến toàn cục ======
let piPrice = 0, countdown = 10;
let piPriceVND = 0;

// ====== Đồng bộ username/uid sau khi Pi SDK xác thực ======
let username = localStorage.getItem("username") || "";
let uid = localStorage.getItem("uid") || "";

async function ensureTrainLogin() {
  // pisdk314.js thực hiện Pi.authenticate bất đồng bộ khi trang khởi tạo.
  // Chờ kết quả đó thay vì gọi authenticate lần thứ hai.
  for (let attempt = 0; attempt < 60; attempt++) {
    username = localStorage.getItem("username") || "";
    uid = localStorage.getItem("uid") || "";

    if (username && uid) {
      const usernameElement = document.getElementById("username");
      if (usernameElement) usernameElement.innerText = username;
      return true;
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  throw new Error("Không nhận được thông tin đăng nhập Pi");
}

ensureTrainLogin().catch((error) => {
  console.error("❌ Pi authentication failed:", error);
  alert(window.i18n?.login_required || "⚠️ Vui lòng đăng nhập bằng Pi Browser trước khi thanh toán.");
});

// ====== Lấy giá Pi ======
async function fetchPiPrice() {
  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/pi-price", { cache: "no-store" });
    if (!res.ok) throw new Error(`API HTTP ${res.status}`);
    const data = await res.json();
    piPrice = Number(data.priceUSDT);
    const usdtBuy = Number(data.usdtBuy);
    piPriceVND = piPrice * usdtBuy;
    if (data.success !== true || !Number.isFinite(piPrice) || piPrice <= 0 || !Number.isFinite(usdtBuy) || usdtBuy <= 0 || !Number.isFinite(piPriceVND) || piPriceVND <= 0) throw new Error(data.error || "Giá Pi không hợp lệ");
    document.getElementById("pi-price").innerText =
      `${window.i18n?.pi_current_rate || "💱 Giá Pi"}: ${piPrice.toFixed(5)} USDT`;
    updatePiAmount();
  } catch (error) {
    document.getElementById("pi-price").innerText =
      window.i18n?.pi_price_error || "⚠️ Không lấy được giá Pi.";
    console.error("❌ Lỗi fetchPiPrice:", error);
  }
}

// ====== Tính số Pi cần thanh toán ======
function updatePiAmount() {
  const amount = parseInt(document.getElementById("amount").value || "0");
  const totalVND = amount * 1.05; // +5% phí
  const piNeeded = piPrice ? (totalVND / (piPriceVND)).toFixed(6) : "...";
  document.getElementById("pi-amount").innerText = `${piNeeded} π`;
  return parseFloat(piNeeded);
}

// ====== Countdown cập nhật giá ======
function startCountdown() {
    // Dùng mốc thời gian tuyệt đối, không giảm biến theo số lần callback.
    // Nhờ vậy timer không chạy nhanh khi interval bị gọi lặp hoặc trình duyệt trễ nhịp.
    if (window.__payofpiPriceCountdownTimer) {
      clearInterval(window.__payofpiPriceCountdownTimer);
    }

    let nextRefreshAt = Date.now() + 10000;
    const countdownEl = document.getElementById("countdown");

    const renderCountdown = () => {
      const remainingMs = nextRefreshAt - Date.now();
      const remainingSeconds = Math.max(0, Math.ceil(remainingMs / 1000));

      if (remainingMs <= 0) {
        // Đặt mốc mới trước khi gọi fetch để không thể gọi lặp trong cùng chu kỳ.
        nextRefreshAt = Date.now() + 10000;
        fetchPiPrice();
      }

      if (countdownEl && countdownEl.isConnected) {
        const shownSeconds = remainingMs <= 0 ? 10 : remainingSeconds;
        countdownEl.innerText = `${window.i18n?.countdown_update || "⏳ Cập nhật giá sau"}: ${shownSeconds}s`;
      }
    };

    // Lấy giá ngay khi mở trang; chu kỳ cập nhật kế tiếp là 10 giây sau đó.
    fetchPiPrice();
    renderCountdown();
    window.__payofpiPriceCountdownTimer = setInterval(renderCountdown, 250);
  }

// ✅ Hàm nén ảnh (resize + convert base64)
function resizeImage(file, maxSize, callback) {
  const reader = new FileReader();
  reader.onload = function (event) {
    const img = new Image();
    img.onload = function () {
      let width = img.width;
      let height = img.height;

      if (width > height && width > maxSize) {
        height *= maxSize / width;
        width = maxSize;
      } else if (height > maxSize) {
        width *= maxSize / height;
        height = maxSize;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      callback(canvas.toDataURL("image/jpeg", 0.5)); // trả về base64
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

// ✅ Hàm submit thanh toán
function submitPayment() {
  if (!username || !uid) {
    alert(window.i18n?.login_required || "⚠️ Vui lòng đăng nhập bằng Pi Browser.");
    return;
  }

  const fullname = document.getElementById("fullname").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const customerCode = document.getElementById("customerCode").value.trim();
  const address = document.getElementById("address").value.trim();
  const amountVND = parseInt(document.getElementById("amount").value);
  const file = document.getElementById("invoiceFile").files[0];

  if (!fullname || !phone || !customerCode || !address || !amountVND) {
    alert(window.i18n?.fill_all_fields || "⚠️ Vui lòng nhập đầy đủ thông tin.");
    return;
  }

  const amountPi = updatePiAmount();

  if (file) {
    resizeImage(file, 800, (base64Image) => {
      createPiPayment(amountPi, fullname, phone, customerCode, address, amountVND, base64Image);
    });
  } else {
    createPiPayment(amountPi, fullname, phone, customerCode, address, amountVND, "");
  }
}

// ✅ Hàm tạo payment Pi
function createPiPayment(amountPi, fullname, phone, customerCode, address, amountVND, base64Image) {
  if (typeof Pi === "undefined" || !Pi.createPayment) {
    alert(window.i18n?.pi_sdk_missing || "⚠️ Pi SDK không sẵn sàng, vui lòng mở bằng Pi Browser.");
    return;
  }

  Pi.createPayment({
    amount: amountPi,
    memo: `Thanh toán ${customerCode} (${phone})`,
    metadata: {
      username, uid,
      fullname, phone,
      customerCode, address,
      amount: amountVND,
      imageUrl: base64Image
    }
  }, {
    onReadyForServerApproval(paymentId) {
      fetch("https://api.onlypi.me/server/payofpi/api/approve-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId })
      }).catch(err => console.error("❌ Lỗi approve:", err));
    },
    onReadyForServerCompletion(paymentId, txid) {
      fetch("https://api.onlypi.me/server/payofpi/api/complete-other-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId, txid })
      })
        .then(() => {
          alert(window.i18n?.payment_success || "✅ Giao dịch thành công!");
          window.location.reload();
        })
        .catch(err => console.error("❌ Lỗi complete:", err));
    },
    onCancel(paymentId) {
      console.warn("❌ Người dùng hủy giao dịch:", paymentId);
      fetch("https://api.onlypi.me/server/payofpi/api/cancel-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId })
      })
        .then(res => res.json())
        .then(data => console.log("🚫 Hủy backend:", data))
        .catch(err => console.error("❌ Lỗi cancel:", err))
        .finally(() => window.location.reload());
    },
    onError(error) {
      console.error("❌ Payment error:", error);
      alert(window.i18n?.pi_payment_error || "❌ Có lỗi xảy ra khi thanh toán Pi.");
    }
  });
}

// ====== Khởi chạy ======
fetchPiPrice();
startCountdown();
document.getElementById("amount").addEventListener("input", updatePiAmount);