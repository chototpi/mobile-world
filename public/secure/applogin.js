const notice = document.getElementById("notice");
const loginForm = document.getElementById("loginForm");
const otpModal = document.getElementById("otpModal");

// Kiểm tra nếu đã login trước đó
const linkedUsername = localStorage.getItem("username");
if (linkedUsername) {
  notice.innerText = "Bạn đã đăng nhập bằng tài khoản: " + linkedUsername;
  notice.style.display = "block";
  loginForm.style.display = "none";
} else {
  loginForm.style.display = "block"; // luôn hiển thị form
}

// Bước 1: login
async function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!username || !password) {
    alert("❌ Vui lòng nhập đầy đủ tên tài khoản và mật khẩu.");
    return;
  }

  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/login-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();
    if (!data.success) {
      alert(data.message || "❌ Đăng nhập thất bại.");
      window.location.href = "pi://payofpi.click/updateinfo.html";
      return;
    }

    if (data.step === "otp_required") {
      // Hiển thị popup OTP
      otpModal.style.display = "flex";
      localStorage.setItem("tmp-uid", data.uid);
      localStorage.setItem("tmp-username", data.username);
    } else {
      // Login bình thường (không OTP)
      localStorage.setItem("username", data.username);
      localStorage.setItem("uid", data.uid);
      alert("✅ Đăng nhập thành công!");
      window.location.href = "account.html";
      }
  } catch (err) {
    console.error("❌ Lỗi khi đăng nhập:", err);
    alert("❌ Lỗi máy chủ hoặc kết nối. Vui lòng thử lại sau.");
  }
}

// Bước 2: Xác nhận OTP
async function confirmOtp() {
  const otp = document.getElementById("otpInput").value.trim();
  const uid = localStorage.getItem("tmp-uid");
  const username = localStorage.getItem("tmp-username");

  if (!otp) {
    alert("❌ Vui lòng nhập OTP.");
    return;
  }

  try {
    const res = await fetch("https://api.onlypi.me/server/payofpi/confirm-login-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid, otp })
    });

    const data = await res.json();
    if (!data.success) {
      alert(data.message || "❌ OTP không hợp lệ.");
      return;
    }

    // ✅ Đăng nhập thành công
    localStorage.setItem("username", username);
    localStorage.setItem("uid", uid);
    localStorage.removeItem("tmp-uid");
    localStorage.removeItem("tmp-username");
    otpModal.style.display = "none";

    alert("✅ Đăng nhập thành công!");
    window.location.href = "account.html";

  } catch (err) {
    console.error("❌ Lỗi xác thực OTP:", err);
    alert("❌ Lỗi máy chủ hoặc kết nối. Vui lòng thử lại sau.");
  }
}

function closeOtpModal() {
    const uid = localStorage.getItem("tmp-uid");
    const username = localStorage.getItem("tmp-username");

    if (uid) {
        fetch("https://api.onlypi.me/server/payofpi/cancel-login-otp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ uid })
        }).catch(err => console.error("❌ Lỗi huỷ OTP:", err));
    }

    otpModal.style.display = "none";
    localStorage.removeItem("tmp-uid");
    localStorage.removeItem("tmp-username");
}