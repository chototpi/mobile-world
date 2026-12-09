// Lấy username/uid từ localStorage (đã lưu trước)
let username = localStorage.getItem("username") || "";
let uid = localStorage.getItem("uid") || "";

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

// ====== Submit payment ======
async function submitPayment() {
    const btn = document.getElementById("submitBtn");
    if (btn.disabled) return;
    btn.disabled = true;

    const oldText = btn.innerText;
    btn.innerText = "...";

    const fullname = document.getElementById("fullname").value.trim();
    const account = document.getElementById("accountNumber").value.trim();
    const bank = document.getElementById("bank").value;
    const vndAmount = parseInt(document.getElementById("amount").value || 0);

    username = username || localStorage.getItem("username") || "";
    uid = uid || localStorage.getItem("uid") || "";

    if (!username || !uid) {
        alert("⚠️ Vui lòng đăng nhập Pi Network!");
        return resetBtn();
    }

    if (!fullname || !account || !bank || !vndAmount) {
        alert("⚠️ Vui lòng điền đầy đủ thông tin.");
        return resetBtn();
    }

    const userInfoOk = await checkUserInfo(username);
    if (!userInfoOk) {
        alert("⚠️ Bạn cần cập nhật thông tin để sử dụng tính năng này!");
        window.location.href = "updateinfo.html";
        return;
    }

    const min = parseInt(document.getElementById("amount").min || "0");
    const max = parseInt(document.getElementById("amount").max || "999999999");

    if (vndAmount < min) {
        alert(`Số tiền tối thiểu ${min.toLocaleString()} VNĐ`);
        return resetBtn();
    }

    if (vndAmount > max) {
        alert(`Số tiền tối đa ${max.toLocaleString()} VNĐ`);
        return resetBtn();
    }

    const amountPi = updatePiAmount();

    try {
        // 🔎 1️⃣ Kiểm tra số dư
        const resBalance = await fetch("https://api.onlypi.me/server/payofpi/api/get-balance", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ uid })
        });

        const dataBalance = await resBalance.json();
        const balance = dataBalance.success ? parseFloat(dataBalance.balance) : 0;

        // ✅ Nếu đủ tiền → trừ balance
        if (balance >= amountPi) {

            const resPay = await fetch("https://api.onlypi.me/server/payofpi/api/pay-deposit-balance", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    uid,
                    amountPi,
                    fullname,
                    accountNumber: account,
                    bank,
                    vnd_amount: vndAmount
                })
            });

            const result = await resPay.json();

            if (result.success) {
                alert(`✅ Thanh toán thành công! Đã trừ ${amountPi} π`);
                location.reload();
            } else {
                alert(`⚠️ Thanh toán thất bại: ${result.error || ''}`);
            }

        } else {
            // ❌ KHÔNG dùng SDK nữa
            alert("⚠️ Số dư không đủ, bạn cần nạp thêm Pi vào ứng dụng để thanh toán.");
            // Chuyển hướng sang trang nạp Pi
            window.location.href = "depositpi.html";
        }

    } catch (err) {
        console.error("❌ Lỗi submitPayment:", err);
        alert("⚠️ Có lỗi xảy ra.");
    } finally {
        resetBtn();
    }

    function resetBtn() {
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

// ====== Khởi chạy ======
startCountdown();
const amountInput = document.getElementById("amount");
if (amountInput) amountInput.addEventListener("input", updatePiAmount);