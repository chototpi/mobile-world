document.addEventListener("DOMContentLoaded", async function () {
  try {
    const response = await fetch(
      "/api/payofpi-proxy/api/session",
      { method: "GET", credentials: "same-origin", cache: "no-store", headers: { "Accept": "application/json" } }
    );

    if (response.status === 401) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("username");
      localStorage.removeItem("uid");
      return;
    }

    const data = await response.json();
    if (!response.ok || !data.success || !data.user) {
      throw new Error(data.error || "Không thể kiểm tra phiên đăng nhập");
    }

    localStorage.setItem("username", data.user.username);
    localStorage.setItem("uid", String(data.user.uid));
    localStorage.removeItem("accessToken");
    console.log("✅ Phiên Pay Of Pi hợp lệ:", data.user.username);
  } catch (error) {
    console.error("❌ Lỗi kiểm tra phiên Pay Of Pi:", error);
  }
});
