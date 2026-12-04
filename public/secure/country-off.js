async function submitPayment() {
  const country = localStorage.getItem("country") || "your country";

  // ⚠️ Kiểm tra quốc gia trước khi thanh toán
  if (country !== "Việt Nam") {   // ví dụ: chỉ cho phép VN, các nước khác báo chưa có sẵn
    const msg = (window.i18n?.service_not_available || 
      "Dịch vụ của chúng tôi chưa có sẵn tại {country}")
      .replace("{country}", country);

    alert("⚠️ " + msg);
    return; // ⛔ dừng không chạy tiếp thanh toán
  }

  // ✅ Nếu hợp lệ mới chạy logic thanh toán thật sự
  try {
    // code thanh toán hiện tại của bạn ở đây
    console.log("🔑 Đang thực hiện thanh toán...");
  } catch (err) {
    console.error("❌ Lỗi thanh toán:", err);
    alert("⚠️ Có lỗi xảy ra khi thanh toán.");
  }
}

// Gán sự kiện click cho nút
document.getElementById("btnPay").addEventListener("click", submitPayment);