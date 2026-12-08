// ===============================
// ✅ Load pending đơn
// ===============================
async function loadPendingCounts() {
  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/admin-pending-counts", {
      cache: "no-store" // ⚠️ tránh cache khi back
    });
    const counts = await res.json();

    document.getElementById("count-topup").innerText   = counts.topup   ?? 0;
    document.getElementById("count-deposit").innerText = counts.deposit ?? 0;
    document.getElementById("count-electric").innerText= counts.electric?? 0;
    document.getElementById("count-water").innerText   = counts.water   ?? 0;
    document.getElementById("count-other").innerText   = counts.other   ?? 0;
    document.getElementById("count-withdraw").innerText= counts.withdraw?? 0;
	document.getElementById("count-kyc").innerText= counts.kyc?? 0;
    document.getElementById("count-buypi").innerText   = counts.buypi   ?? 0;
    document.getElementById("count-qrpay").innerText   = counts.qrpay   ?? 0;
  } catch (err) {
    console.error("❌ Lỗi load pending counts:", err);
  }
}

// ===============================
// 🚀 Load lần đầu
// ===============================
document.addEventListener("DOMContentLoaded", () => {
  loadPendingCounts();
});

// ===============================
// 🔄 Khi BACK / FORWARD (KHÔNG reload trang)
// ===============================
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    // 👉 Trang lấy từ bfcache
    loadPendingCounts();
  }
});
