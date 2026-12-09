let username = localStorage.getItem("username") || "";
let uid = localStorage.getItem("uid") || "";
let kycStatus = localStorage.getItem("kycStatus") || "unknown";

if (username) document.getElementById("username").innerText = username;

// =========================================
// GIÁ PI - LẤY TỪ API NỘI BỘ PAY OF PI
// =========================================
let piPrice = null;
let piPriceVND = 0;
let piPriceReady = false;
let priceFetching = null;
let priceStatus = "loading"; // loading | ready | error

// Vẽ lại text giá Pi theo trạng thái hiện tại.
// Gọi lại bất cứ lúc nào (kể cả sau khi lang.js / applyI18n chạy) để text luôn đúng.
function renderPriceStatus() {
    const el = document.getElementById("pi-price");
    if (!el) return;

    let text;
    if (priceStatus === "ready" && Number.isFinite(piPrice) && piPrice > 0) {
        text = `${window.i18n?.pi_current_rate || "💱 Giá Pi"}: ${piPrice.toFixed(5)} USDT`;
    } else if (priceStatus === "error") {
        text = window.i18n?.pi_price_error || "⚠️ Không lấy được giá Pi.";
    } else {
        text = window.i18n?.loading_price || "🔄 Đang lấy giá Pi...";
    }

    if (el.innerText !== text) el.innerText = text;
}

// ====== LẤY GIÁ PI ======
async function fetchPiPrice() {

    // Nếu đang có request thì dùng chung kết quả,
    // không bỏ qua lần gọi mới.
    if (priceFetching) {
        return priceFetching;
    }

    priceFetching = (async () => {
        try {
            // Timeout 8s: tránh request treo (hay gặp khi quay lại trang trong Pi Browser)
            // làm priceFetching kẹt mãi và mọi lần gọi sau đều dùng chung request treo đó.
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000);

            let res;
            try {
                res = await fetch(
                    "https://api.onlypi.me/server/payofpi/api/pi-price?t=" + Date.now(),
                    { cache: "no-store", signal: controller.signal }
                );
            } finally {
                clearTimeout(timeoutId);
            }

            if (!res.ok) {
                throw new Error(`API HTTP ${res.status}`);
            }

            const data = await res.json();
            const newPrice = Number(data.priceUSDT);
        const usdtSell = Number(data.usdtSell);
            const newPriceVND = newPrice * usdtSell;

            if (
                data.success !== true ||
                !Number.isFinite(newPrice) || newPrice <= 0 ||
                !Number.isFinite(usdtSell) || usdtSell <= 0 ||
                !Number.isFinite(newPriceVND) || newPriceVND <= 0
            ) {
                throw new Error("Giá Pi không hợp lệ");
            }

            piPrice = newPrice;
        piPriceVND = newPriceVND;
            piPriceReady = true;
            priceStatus = "ready";

            renderPriceStatus();

            updatePiAmount();

            console.log("✅ Đã cập nhật giá Pi:", piPrice);

            return piPrice;

        } catch (err) {

            piPrice = null;
            piPriceReady = false;
            priceStatus = "error";

            renderPriceStatus();

            document.getElementById("pi-amount").innerText =
                "0.000000 π";

            console.error("❌ fetchPiPrice error:", err);

            return null;

        } finally {
            priceFetching = null;
        }
    })();

    return priceFetching;
}

// =======================================================
// 💰 TÍNH SỐ PI NHẬN ĐƯỢC
// =======================================================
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
    const totalVND = amount * 0.96;

    const piNeeded = totalVND / piPriceVND;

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

// =======================================================
// ⏳ COUNTDOWN CẬP NHẬT GIÁ
// =======================================================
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

// =======================================================
// 🔒 KIỂM TRA TRẠNG THÁI KYC
// =======================================================
async function checkKycStatus() {
    try {
        const URL_VERIFY = `https://api.onlypi.me/server/payofpi/api/status-kyc?uid=${encodeURIComponent(uid)}&username=${encodeURIComponent(username)}`;

        console.log("🔍 Kiểm tra KYC từ URL_VERIFY...");

        const response = await fetch(URL_VERIFY, {
            headers: {
                Accept: "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        if (data.success && data.kyc?.status) {
            kycStatus = data.kyc.status;
        } else {
            kycStatus = "unknown";
        }

        localStorage.setItem("kycStatus", kycStatus);

        console.log(`✅ KYC status: ${kycStatus}`);

        return kycStatus;

    } catch (err) {
        console.error("❌ Lỗi kiểm tra KYC:", err);

        kycStatus = "unknown";
        localStorage.setItem("kycStatus", "unknown");

        return "unknown";
    }
}

// 💸 TẠO GIAO DỊCH MUA PI
// ⚙️ Cấu hình bật/tắt kiểm tra KYC
const ENABLE_KYC_CHECK = false; // 👉 bật lại khi cần

async function acceptPayment() {
  const country = document.getElementById("countryInput").value.trim();
  const amount_vnd = parseInt(document.getElementById("amount").value);
  const amount_pi = updatePiAmount();

  if (!country || !amount_vnd) {
    alert("⚠️ Vui lòng nhập đầy đủ thông tin.");
    return;
  }

  // ✅ 1️⃣ Kiểm tra quốc gia (chỉ cho phép Việt Nam)
  const normalizedCountry = country.toLowerCase();
  const vietnamAliases = ["vietnam", "viet nam", "việt nam"];
  if (!vietnamAliases.some(alias => normalizedCountry.includes(alias))) {
    alert(window.i18n?.buypi_vietnam_only || "⚠️ Chức năng mua Pi chỉ khả dụng tại Việt Nam.");
    return;
  }

  // ✅ 2️⃣ Giới hạn số tiền
  const minAmount = 50000, maxAmount = 50000000;
  if (amount_vnd < minAmount) {
    alert(`⚠️ Số tiền tối thiểu là ${minAmount.toLocaleString("vi-VN")}₫`);
    return;
  }
  if (amount_vnd > maxAmount) {
    alert(`⚠️ Số tiền tối đa là ${maxAmount.toLocaleString("vi-VN")}₫`);
    return;
  }

  // ✅ 3️⃣ Kiểm tra thông tin cá nhân trong user_security
  const userInfoOk = await checkUserInfo(username);
  if (!userInfoOk) {
    alert("⚠️ Bạn cần cập nhật thông tin để sử dụng tính năng mua Pi!");
    window.location.href = "updateinfo.html";
    return;
  }

  // ⚙️ 4️⃣ Nếu tắt KYC → bỏ qua kiểm tra
  if (!ENABLE_KYC_CHECK) {
    if (!confirm("💰 Xác nhận tạo giao dịch mua Pi? Lưu ý thời hạn để bạn thanh toán là 10 phút từ lúc bạn xác nhận.")) return;
    return createBuyPiTransaction(amount_vnd, amount_pi);
  }

  // ✅ 5️⃣ Kiểm tra KYC nếu bật
  const currentStatus = await checkKycStatus();

  if (currentStatus === "approved") {
    if (!confirm("💰 Xác nhận tạo giao dịch mua Pi?")) return;
    return createBuyPiTransaction(amount_vnd, amount_pi);
  } 
  else if (currentStatus === "pending") {
    alert("⏳ Hồ sơ KYC của bạn đang chờ duyệt. Vui lòng quay lại sau khi được phê duyệt.");
  } 
  else if (currentStatus === "rejected") {
    alert("❌ Hồ sơ KYC của bạn đã bị từ chối. Vui lòng cập nhật lại thông tin xác minh.");
    window.location.href = "verify-user.html";
  } 
  else {
    alert("⚠️ Bạn cần xác minh tài khoản Pay Of Pi trước khi mua Pi!");
    window.location.href = "verify-user.html";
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

// ✅ Hàm tạo giao dịch mua Pi
async function createBuyPiTransaction(amount_vnd, amount_pi) {
  const body = {
    uid,
    username,
    amount_vnd,
    amount_pi,
    pi_price_usdt: piPrice
  };

  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/create-buypi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    const data = await res.json();

    if (data.success) {
      localStorage.setItem("buypi-transaction", JSON.stringify(data.transaction));
      window.location.href = "popup-buypi.html";
    } else {
      alert("❌ " + (data.error || "Không thể tạo giao dịch."));
    }
  } catch (err) {
    alert("❌ Lỗi gửi yêu cầu: " + err.message);
  }
}

// =======================================================
// 🚀 KHỞI CHẠY
// =======================================================
startCountdown();
document.getElementById("amount").addEventListener("input", updatePiAmount);
document.getElementById("acceptBtn").addEventListener("click", acceptPayment);