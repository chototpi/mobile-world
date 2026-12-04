// piprice.js
let piPrice = 0;
let countdown = 10;

async function fetchPiPrice() {
  try {
    const res = await fetch("https://www.okx.com/api/v5/market/ticker?instId=PI-USDT");
    const data = await res.json();
    piPrice = parseFloat(data.data[0].last);
    document.getElementById("pi-price").innerText =
      `💱 Tỷ giá Pi hiện tại: ${piPrice.toFixed(4)} USDT`;
    updatePiAmount();
  } catch (err) {
    console.error("❌ Lỗi fetchPiPrice:", err);
    document.getElementById("pi-price").innerText = "⚠️ Không lấy được giá Pi.";
  }
}

function updatePiAmount() {
  const amount = parseInt(document.getElementById("amount")?.value || "0");
  const totalVND = amount * 1.05; // +5% phí
  const piNeeded = piPrice ? (totalVND / (piPrice * 26000)).toFixed(6) : "...";
  const piAmountEl = document.getElementById("pi-amount");
  if (piAmountEl) {
    piAmountEl.innerText = `Số Pi cần thanh toán: ${piNeeded} π`;
  }
  return piNeeded;
}

function startCountdown() {
  setInterval(() => {
    countdown--;
    if (countdown <= 0) {
      fetchPiPrice();
      countdown = 10;
    }
    const countdownEl = document.getElementById("countdown");
    if (countdownEl) {
      countdownEl.innerText = `⏳ Cập nhật giá sau: ${countdown}s`;
    }
  }, 1000);
}

// Khởi chạy tự động khi load file
document.addEventListener("DOMContentLoaded", () => {
  fetchPiPrice();
  startCountdown();
});