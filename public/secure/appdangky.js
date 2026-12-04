  document.addEventListener("DOMContentLoaded", function () {
    const piUsername = localStorage.getItem("username");
    const linked = localStorage.getItem("linked-username");
    const form = document.getElementById("register-form");
    const message = document.getElementById("notice");

    if (piUsername && !linked) {
      form.style.display = "block";
      message.style.display = "none";
      document.getElementById("username").innerText = piUsername;
    } else {
      form.style.display = "none";
      message.style.display = "block";
      message.innerText = "Chỉ có thể tạo tài khoản liên kết trên trình duyệt Pi Browser.";
    }
  });

  function togglePassword(id) {
    const input = document.getElementById(id);
    const toggle = input.nextElementSibling;
    if (input.type === "password") {
      input.type = "text";
      toggle.innerText = "🔐";
    } else {
      input.type = "password";
      toggle.innerText = "👁️";
    }
  }

  function register() {
    const password = document.getElementById("password").value.trim();
    const confirm = document.getElementById("confirm").value.trim();
    const message = document.getElementById("notice");
    const username = localStorage.getItem("username");
    const uid = localStorage.getItem("uid");

    if (!username || !uid) {
      message.style.display = "block";
      message.innerText = "Không xác định được tài khoản Pi.";
      return;
    }

    if (!password || !confirm) {
      message.style.display = "block";
      message.innerText = "Vui lòng nhập đầy đủ thông tin.";
      return;
    }

    if (password.length < 6) {
      message.style.display = "block";
      message.innerText = "Mật khẩu phải có ít nhất 6 ký tự.";
      return;
    }

    if (password !== confirm) {
      message.style.display = "block";
      message.innerText = "Mật khẩu không khớp.";
      return;
    }

    fetch("https://payofpi.click/wallet-backend-v2/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, uid, password })
    })
      .then(res => res.json())
      .then(data => {
        if (data.message && data.message.toLowerCase().includes("thành công")) {
          document.getElementById("successModal").style.display = "block";
          setTimeout(() => {
            document.getElementById("successModal").style.display = "none";
            window.location.href = "connect.html";
          }, 2000);
        } else {
          message.style.display = "block";
          message.innerText = data.message || "Tài khoản đã tồn tại.";
        }
      })
      .catch(() => {
        message.style.display = "block";
        message.innerText = "Lỗi kết nối máy chủ.";
      });
  }