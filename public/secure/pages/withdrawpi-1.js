document.addEventListener("DOMContentLoaded", async function () {
  const linked = localStorage.getItem("linked-username");
  const pi = localStorage.getItem("username");
  const uid = localStorage.getItem("uid");
  const email = localStorage.getItem("email") || ""; // ✅ lấy email từ localStorage nếu có
  const username = linked || pi || "Ẩn danh";
  document.getElementById("username").innerText = username;

  // ✅ Hàm load balance
  async function loadBalance() {
    if (!uid) return;
    try {
      const res = await fetch("https://api.onlypi.me/server/payofpi/api/get-balance-by-username", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username })
      });
      const data = await res.json();
      if (data.success) {
        document.querySelector(".wallet-balance").innerText = parseFloat(data.balance).toFixed(7);
      }
    } catch (err) {
      console.error("❌ Lỗi lấy số dư:", err);
    }
  }

  // Gọi lần đầu
  loadBalance();

  // ✅ Xử lý form rút
  const form = document.getElementById("withdraw-form");
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const amount = parseFloat(document.getElementById("amount").value);
    const address = document.getElementById("wallet").value.trim();
    const inputEmail = document.getElementById("email") ? document.getElementById("email").value.trim() : "";

    const finalEmail = inputEmail || email; // ưu tiên lấy email trong form, nếu trống thì dùng localStorage

    if (!amount || amount <= 0 || !address || !finalEmail) {
      alert("⚠️ Vui lòng nhập đầy đủ số Pi, địa chỉ ví và email.");
      return;
    }

    try {
      const res = await fetch("https://api.onlypi.me/server/payofpi/api/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, username, amount, address, email: finalEmail })
      });
      const data = await res.json();

      if (data.success) {
        // ✅ Hiển thị alert gọn gàng
        alert(data.message);
        loadBalance(); // chỉ cập nhật lại số dư thay vì reload toàn bộ trang
        form.reset();  // clear form
      } else {
        alert(`❌ ${data.error || "Có lỗi xảy ra"}`);
      }
    } catch (err) {
      alert("⚠️ Lỗi kết nối: " + err.message);
    }
  });
});
