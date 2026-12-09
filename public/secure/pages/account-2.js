// =============================
// 🔍 CHECK LOGIN
// =============================
function isLoggedIn() {
  const username = localStorage.getItem("username");
  const uid = localStorage.getItem("uid");
  return !!(username && uid);
}

// =============================
// 🎨 UPDATE UI MENU
// =============================
function updateMenuUI() {
  const logoutMenu = document.getElementById("logoutMenu");

  if (isLoggedIn()) {
    // ✅ đã login → hiện menu
    if (logoutMenu) logoutMenu.style.display = "flex";
  } else {
    // ❌ chưa login → ẩn menu
    if (logoutMenu) logoutMenu.style.display = "none";
  }
}

// =============================
// 🚪 LOGOUT
// =============================
async function signOut() {
  console.log("🚪 Đang đăng xuất Pay Of Pi");

  try {
    await fetch("https://api.onlypi.me/server/payofpi/api/logout", {
      method: "POST",
      credentials: "include",
      headers: { "X-PayOfPi-Request": "1" }
    });
  } catch (error) {
    console.error("Logout API error:", error);
  } finally {
    localStorage.removeItem("username");
    localStorage.removeItem("uid");
    localStorage.removeItem("accessToken");
    updateMenuUI();
    window.location.href = "account.html";
  }
}

// =============================
// 🚀 INIT
// =============================
window.addEventListener("DOMContentLoaded", () => {
  updateMenuUI();
});
