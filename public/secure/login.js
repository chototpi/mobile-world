Pi.init({ version: "2.0", sandbox: false });

function onIncompletePaymentFound(payment) {
  console.log("⚠️ Incomplete payment:", payment);
}

async function signIn() {
  try {
    console.log("🔥 Bắt đầu đăng nhập Pay Of Pi");

    const auth = await Pi.authenticate(
      ["username", "payments"],
      onIncompletePaymentFound
    );

    if (!auth?.accessToken) {
      throw new Error("Pi không trả về accessToken");
    }

    const response = await fetch(
      "/api/payofpi-proxy/api/signin",
      {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "X-PayOfPi-Request": "1"
        },
        body: JSON.stringify({ accessToken: auth.accessToken })
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success || !data.user) {
      throw new Error(data.error || "Không thể xác thực tài khoản Pi");
    }

    // Chỉ lưu UID và username; accessToken chỉ tồn tại tạm trong bộ nhớ.
    localStorage.setItem("username", data.user.username);
    localStorage.setItem("uid", String(data.user.uid));
    localStorage.removeItem("accessToken");

    console.log("✅ Đăng nhập Pay Of Pi thành công");
    location.reload();
  } catch (error) {
    console.error("❌ Lỗi đăng nhập:", error);
    alert(error.message || "Đăng nhập thất bại. Vui lòng thử lại.");
  }
}
