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
// 🔍 Check login helper
function isLoggedIn() {
  const username = localStorage.getItem("username");
  const uid = localStorage.getItem("uid");

  return !!(username && uid);
}

// ⚠️ cảnh báo chung
function requireLogin() {
  alert("⚠️ Vui lòng đăng nhập");
}

// ✅ Xử lý sự kiện nút
function goDeposit() {
  if (!isLoggedIn()) return requireLogin();
  window.location.href = "depositpi.html";
}

function goBuypi() {
  if (!isLoggedIn()) return requireLogin();
  window.location.href = "buypi.html";
}

function goWithdraw() {
  if (!isLoggedIn()) return requireLogin();
  window.location.href = "sendpi.html";
}

function goHistory() {
  if (!isLoggedIn()) return requireLogin();
  window.location.href = "d-w.html";
}
