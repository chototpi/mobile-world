document.addEventListener("DOMContentLoaded", async function () {
  const displayEl = document.getElementById("username");
  const uid = localStorage.getItem("uid");
if (uid) {
  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/get-balance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid })
    });
    const data = await res.json();
    if (data.success) {
      document.querySelector(".wallet-balance").innerText = data.balance;
    }
  } catch (err) {
    console.error("❌ Lỗi lấy số dư theo UID:", err);
  }
}
});

// ✅ Xử lý sự kiện nút
  function goDeposit() {
    window.location.href = "depositpi.html";
  }
  function goBuypi() {
    window.location.href = "buypi.html";
  }
  function goWithdraw() {
    window.location.href = "sendpi.html";
  }
  function goHistory() {
    window.location.href = "d-w.html";
  }
