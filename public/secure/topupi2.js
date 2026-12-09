let piPrice = 0;
let piPriceVND = 0;
let countdown = 10;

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
    console.error(error);
  }
}

function updatePiAmount() {
  const amount = parseInt(document.getElementById("amount").value) || 0;
  const totalVND = amount * 1.05;
  const piNeeded = piPrice > 0 ? (totalVND / (piPriceVND)).toFixed(6) : "...";
  document.getElementById("pi-amount").innerText = `${piNeeded} π`;
  return piNeeded;
}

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

// ✅ Lấy thông tin đăng nhập từ localStorage
let username = localStorage.getItem("username");
let uid = localStorage.getItem("uid");

if (!username || !uid) {
  alert(window.i18n?.login_required || "⚠️ Vui lòng đăng nhập Pi trước khi thanh toán.");
  // window.location.href = "login.html"; // nếu bạn có trang login riêng
} else {
  document.getElementById("username").innerText = username;
}

// ✅ Nạp giá Pi và khởi động đếm ngược
fetchPiPrice();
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

    const totalVND = amount * 1.05;
    const amountPi = piPrice > 0 ? (totalVND / (piPriceVND)).toFixed(6) : 0;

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
      // 🔹 Thanh toán bằng Pi Network
      Pi.createPayment(
        {
          amount: amountPi,
          memo: `Nạp ${amount}₫ cho ${carrier} số ${phone}`,
          metadata: { carrier, phone, amount, username, uid }
        },
        {
          onReadyForServerApproval(paymentId) {
            fetch("https://api.onlypi.me/server/payofpi/api/approve-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId })
            }).catch(err => console.error("❌ Approve error:", err));
          },
          onReadyForServerCompletion(paymentId, txid) {
            fetch("https://api.onlypi.me/server/payofpi/api/complete-topup-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId, txid })
            })
              .then(() => window.location.reload())
              .catch(err => console.error("❌ Complete error:", err));
          },
          onCancel(paymentId) {
            console.warn("❌ Người dùng hủy giao dịch:", paymentId);
            fetch("https://api.onlypi.me/server/payofpi/api/cancel-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId })
            }).finally(() => window.location.reload());
          },
          onError(error) {
            console.error("❌ Lỗi thanh toán:", error);
            window.location.reload();
          }
        }
        );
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