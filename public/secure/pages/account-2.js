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
function signOut() {
  console.log("🚪 Đã đăng xuất");

  // ❗ chỉ xoá dữ liệu login (an toàn hơn clear)
  localStorage.removeItem("username");
  localStorage.removeItem("uid");
  localStorage.removeItem("accessToken");

  // nếu bạn có thêm key khác liên quan user thì xoá ở đây

  // cập nhật UI ngay
  updateMenuUI();

  // chuyển về trang login
  window.location.href = "account.html";
}

// =============================
// 🚀 INIT
// =============================
window.addEventListener("DOMContentLoaded", () => {
  updateMenuUI();
});
