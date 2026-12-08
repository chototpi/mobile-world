  document.addEventListener("DOMContentLoaded", function () {
    const piUsername = localStorage.getItem("username");
    const uid = localStorage.getItem("uid");
    const accessToken = localStorage.getItem("accessToken");
    const form = document.getElementById("security-form");
    const message = document.getElementById("notice");

    if (piUsername && uid && accessToken) {
      form.style.display = "block";
      message.style.display = "none";
      document.getElementById("username").innerText = piUsername;
    } else {
      form.style.display = "none";
      message.style.display = "block";
      message.innerText = "Bạn chỉ có thể cập nhật thông tin trên Pi Browser sau khi đăng nhập.";
    }
  });

  function saveSecurity() {
    const name = document.getElementById("name").value.trim();
    const phone_number = document.getElementById("phone_number").value.trim();
    const email = document.getElementById("email").value.trim();
    const username = localStorage.getItem("username");
    const uid = localStorage.getItem("uid");
    const message = document.getElementById("notice");

    if (!username || !uid) {
      message.style.display = "block";
      message.innerText = "Không xác định được tài khoản Pi.";
      return;
    }

    if (!name || !phone_number || !email) {
      message.style.display = "block";
      message.innerText = "Vui lòng nhập đầy đủ thông tin.";
      return;
    }

    fetch("https://api.onlypi.me/server/payofpi/api/security", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, uid, name, phone_number, email })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          document.getElementById("successModal").style.display = "block";
        } else {
          message.style.display = "block";
          message.innerText = data.message || "Lỗi khi lưu thông tin.";
        }
      })
      .catch(() => {
        message.style.display = "block";
        message.innerText = "Lỗi kết nối máy chủ.";
      });
  }
