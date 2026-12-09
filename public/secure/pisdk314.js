(async function initPayOfPiPiAuth() {
  try {
    const sessionResponse = await fetch(
      "/api/payofpi-proxy/api/session",
      { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } }
    );

    if (sessionResponse.ok) {
      const session = await sessionResponse.json();
      if (session.success && session.user) {
        localStorage.setItem("username", session.user.username);
        localStorage.setItem("uid", String(session.user.uid));
        localStorage.removeItem("accessToken");
        console.log("✅ Đã khôi phục phiên Pay Of Pi");
        return;
      }
    }

    if (!window.Pi) {
      throw new Error("Pi SDK chưa sẵn sàng. Vui lòng mở bằng Pi Browser.");
    }

    window.Pi.init({ version: "2.0", sandbox: false });
    const auth = await window.Pi.authenticate(["username", "payments"], () => {});
    if (!auth?.accessToken) throw new Error("Pi không trả về accessToken");

    const response = await fetch(
      "/api/payofpi-proxy/api/signin",
      {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-PayOfPi-Request": "1"
        },
        body: JSON.stringify({ accessToken: auth.accessToken })
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success || !data.user) {
      throw new Error(data.error || "Không thể tạo phiên đăng nhập");
    }

    localStorage.setItem("username", data.user.username);
    localStorage.setItem("uid", String(data.user.uid));
    localStorage.removeItem("accessToken");
    console.log("✅ Đăng nhập Pay Of Pi thành công");
  } catch (error) {
    console.error("❌ Pay Of Pi authentication error:", error);
  }
})();
