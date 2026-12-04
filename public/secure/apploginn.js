const piUsername = localStorage.getItem("username");
    if (piUsername) {
      document.getElementById("notice").innerText = "Bạn đã đăng nhập bằng tài khoản: " + piUsername;
      document.getElementById("notice").style.display = "block";
    } else {
      document.getElementById("loginForm").style.display = "block";
    }

  async function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!username || !password) {
    alert("❌ Vui lòng nhập đầy đủ tên tài khoản và mật khẩu.");
    return;
  }

  try {
    const res = await fetch("https://payofpi.click/wallet-backend-v2/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Lỗi không xác định");

    if (data.success && data.username) {
      localStorage.setItem("username", data.username);
      localStorage.setItem("linked-username", data.username);
      if (data.uid) {
        localStorage.setItem("uid", data.uid);
      }

      alert("✅ Đăng nhập thành công!");
      window.location.href = "account.html";
    } else {
      alert(data.message || "❌ Sai thông tin đăng nhập!");
    }
  } catch (err) {
    console.error("❌ Lỗi khi đăng nhập:", err);
    alert("❌ Lỗi máy chủ hoặc kết nối. Vui lòng thử lại sau.");
  }
}