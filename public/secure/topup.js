// ✅ Lấy thông tin đăng nhập từ localStorage
let username = localStorage.getItem("username");
let uid = localStorage.getItem("uid");

// =========================================
// GIÁ PI - LẤY TỪ API NỘI BỘ PAY OF PI
// =========================================
let piPrice = null;
let piPriceVND = 0;
let piPriceReady = false;
let priceFetching = false;


// ====== LẤY GIÁ PI ======
async function fetchPiPrice() {
	
    if (priceFetching) return null;
    priceFetching = true;

    try {
        const res = await fetch(
            "https://api.onlypi.me/server/payofpi/api/pi-price",
            { cache: "no-store" }
        );

        if (!res.ok) {
            throw new Error(`API HTTP ${res.status}`);
        }

        const data = await res.json();
        const newPrice = Number(data.priceUSDT);
        const usdtBuy = Number(data.usdtBuy);
        const newPriceVND = newPrice * usdtBuy;

        if (
            data.success !== true ||
            !Number.isFinite(newPrice) || newPrice <= 0 ||
            !Number.isFinite(usdtBuy) || usdtBuy <= 0 ||
            !Number.isFinite(newPriceVND) || newPriceVND <= 0
        ) {
            throw new Error("Giá không hợp lệ");
        }

        piPrice = newPrice;
        piPriceVND = newPriceVND;
        piPriceReady = true;

        document.getElementById("pi-price").innerText =
            `${window.i18n?.pi_current_rate || "💱 Giá Pi"}: ${piPrice.toFixed(5)} USDT`;
        updatePiAmount();
        console.log("✅ Giá Pi:", piPrice);
        return piPrice;

    } catch (err) {

        piPrice = null;
        piPriceReady = false;

        document.getElementById("pi-price").innerText =
            window.i18n?.pi_price_error || "⚠️ Không lấy được giá Pi.";
        document.getElementById("pi-amount").innerText =
            "0.000000 π";
        console.error("❌ fetchPiPrice error:", err);
        return null;
    } finally {
        priceFetching = false;
    }
}

// ====== TÍNH SỐ PI CẦN THANH TOÁN ======
function updatePiAmount() {

    const amount = Number(
        document.getElementById("amount").value || 0
    );

    // Chưa có giá Pi hợp lệ thì không tính
    if (
        !piPriceReady ||
        !Number.isFinite(piPrice) || piPrice <= 0 ||
        !Number.isFinite(piPriceVND) || piPriceVND <= 0
    ) {
        document.getElementById("pi-amount").innerText =
            "0.000000 π";
        return null;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        document.getElementById("pi-amount").innerText =
            "0.000000 π";
        return 0;
    }

    const totalVND = amount * 1.05;
    const piNeeded = totalVND / (piPriceVND);

    if (!Number.isFinite(piNeeded) || piNeeded <= 0) {
        document.getElementById("pi-amount").innerText =
            "0.000000 π";
        return null;
    }

    const result = Number(piNeeded.toFixed(6));
    document.getElementById("pi-amount").innerText =
        `${result.toFixed(6)} π`;
    return result;
}


// ====== COUNTDOWN TỰ ĐỘNG CẬP NHẬT GIÁ ======
let countdown = 10;
let countdownTimer = null;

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

// ✅ Hàm xử lý giao dịch pending (nếu có)
function handleIncompletePayment(payment) {
  const paymentId = payment.identifier;
  const txid = payment.transaction?.txid;
  if (!txid) return;

  fetch("https://api.onlypi.me/server/payofpi/api/approve-payment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paymentId })
  })
    .then(() => {
      return fetch("https://api.onlypi.me/server/payofpi/api/complete-topup-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId, txid })
      });
    })
    .catch(err => console.error("❌ Lỗi xử lý pending:", err));
}

if (!username || !uid) {
  console.warn(window.i18n?.login_required || "⚠️ Vui lòng đăng nhập Pi để tiếp tục");
  // window.location.href = "account.html"; // nếu bạn muốn chuyển trang thì mở lại dòng này
} else {
  document.getElementById("username").innerText = username;
}

// ✅ Nạp giá Pi và khởi động đếm ngược
startCountdown();

// ✅ Khi người dùng thay đổi mệnh giá
document.getElementById("amount").addEventListener("change", updatePiAmount);

// ======================================================
// 🪙 GỬI THANH TOÁN
// ======================================================
async function submitPayment() {
  const btn = document.getElementById("submitBtn");
  if (btn.disabled) return;
  btn.disabled = true;
  const oldText = btn.innerText;
  btn.innerText = "...";

  try {
    const carrier = document.getElementById("carrier").value;
    const amount = parseInt(document.getElementById("amount").value);
    const phone = document.getElementById("phone").value.trim();

    if (!phone || phone.length < 9) {
      alert("⚠️ Vui lòng nhập số điện thoại hợp lệ.");
      return;
    }

    // Kiểm tra thông tin cá nhân trong user_security
    const userInfoOk = await checkUserInfo(username);
    if (!userInfoOk) {
        alert("⚠️ Bạn cần cập nhật thông tin để sử dụng tính năng này!");
        window.location.href = "updateinfo.html";
        return;
    }

    const totalVND = amount * 1.05;
    const amountPi = piPrice > 0 && piPriceVND > 0 ? (totalVND / piPriceVND).toFixed(6) : 0;

    // ✅ Kiểm tra số dư
    const resBalance = await fetch("https://api.onlypi.me/server/payofpi/api/get-balance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid })
    });
    const dataBalance = await resBalance.json();
    const balance = dataBalance.success ? parseFloat(dataBalance.balance) : 0;

    if (balance >= amountPi) {
      // 🔹 Thanh toán từ số dư ví nội bộ
      const resPay = await fetch("https://api.onlypi.me/server/payofpi/api/pay-topup-balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid,
          amountPi,
          vnd_amount: amount,
          carrier,
          phone
        })
      });
      const result = await resPay.json();
      if (result.success) {
        alert(`✅ Thanh toán thành công từ số dư ví! Trừ ${amountPi} π`);
        window.location.reload();
      } else {
        alert(`⚠️ Thanh toán từ số dư thất bại: ${result.error}`);
      }
    } else {
      alert("⚠️ Số dư không đủ, bạn cần nạp Pi vào ứng dụng để thanh toán.");
    
      // Chuyển hướng sang trang nạp Pi
      window.location.href = "depositpi.html";
    }
  } catch (err) {
    console.error("❌ Lỗi submitPayment:", err);
    alert("⚠️ Có lỗi xảy ra khi thanh toán.");
  } finally {
    setTimeout(() => {
      btn.disabled = false;
      btn.innerText = oldText;
    }, 2000);
  }
}

    // 📋 Kiểm tra thông tin cá nhân người dùng từ bảng user_security
async function checkUserInfo(username) {
  try {
    const res = await fetch(`https://api.onlypi.me/server/payofpi/user-security?username=${encodeURIComponent(username)}`);
    const data = await res.json();

    if (!data.success || !data.data) return false;

    const { name, phone_number, email, country } = data.data;
    // ⚙️ Kiểm tra đủ thông tin cơ bản
    if (!name || !phone_number || !email || !country) return false;

    return true;
  } catch (err) {
    console.error("❌ Lỗi kiểm tra thông tin người dùng:", err);
    return false;
  }
}