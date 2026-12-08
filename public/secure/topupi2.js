let piPrice = 0;
let countdown = 10;

async function fetchPiPrice() {
  try {
    const res = await fetch('https://www.okx.com/api/v5/market/ticker?instId=PI-USDT');
    const data = await res.json();
    piPrice = parseFloat(data.data[0].last);
    document.getElementById("pi-price").innerText =
      `${window.i18n?.pi_current_rate || "💱 Tỷ giá Pi hiện tại"}: ${piPrice.toFixed(4)} USDT`;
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
  const piNeeded = piPrice > 0 ? (totalVND / (piPrice * 27000)).toFixed(6) : "...";
  document.getElementById("pi-amount").innerText = `${piNeeded} π`;
  return piNeeded;
}

function startCountdown() {
  setInterval(() => {
    countdown--;
    if (countdown <= 0) {
      fetchPiPrice();
      countdown = 10;
    }
    document.getElementById("countdown").innerText =
      `${window.i18n?.countdown_update || "⏳ Cập nhật giá sau"}: ${countdown}s`;
  }, 1000);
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
    const amountPi = piPrice > 0 ? (totalVND / (piPrice * 27000)).toFixed(6) : 0;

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