// piprice.js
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
      `💱 Giá Pi: ${piPrice.toFixed(5)} USDT`;
    updatePiAmount();
  } catch (err) {
    console.error("❌ Lỗi fetchPiPrice:", err);
    document.getElementById("pi-price").innerText = "⚠️ Không lấy được giá Pi.";
  }
}

function updatePiAmount() {
  const amount = parseInt(document.getElementById("amount")?.value || "0");
  const totalVND = amount * 1.05; // +5% phí
  const piNeeded = piPrice ? (totalVND / (piPriceVND)).toFixed(6) : "...";
  const piAmountEl = document.getElementById("pi-amount");
  if (piAmountEl) {
    piAmountEl.innerText = `Số Pi cần thanh toán: ${piNeeded} π`;
  }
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

// Khởi chạy tự động khi load file
document.addEventListener("DOMContentLoaded", () => {
  fetchPiPrice();
  startCountdown();
});