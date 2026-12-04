    document.addEventListener("DOMContentLoaded", function () {
      const username = localStorage.getItem("username");
      const accessToken = localStorage.getItem("accessToken");

      if (!username || !accessToken) {
        alert("⚠️ Chỉ có thể đổi mật khẩu trên trình duyệt Pi Browser.");
        window.location.href = "account.html";
        return;
    }
    });

    function changePassword() {
      const newPassword = document.getElementById("newPassword").value.trim();
      const confirmPassword = document.getElementById("confirmPassword").value.trim();
      const message = document.getElementById("message");
      const username = localStorage.getItem("username")?.toLowerCase();

      if (!newPassword || !confirmPassword) {
        message.style.color = "red";
        message.innerText = "Vui lòng điền đầy đủ thông tin.";
        return;
      }

      if (newPassword.length < 8) {
        message.style.color = "red";
        message.innerText = "Mật khẩu mới phải có ít nhất 8 ký tự.";
        return;
      }

      if (newPassword !== confirmPassword) {
        message.style.color = "red";
        message.innerText = "Mật khẩu mới không khớp.";
        return;
      }

      console.log("Sending:", { username, newPassword });
      fetch("https://payofpi.click/wallet-backend-v2/api/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, newPassword })
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          message.style.color = "green";
          message.style.marginLeft = "20px";
          message.innerText = "Cập nhật mật khẩu thành công!";
        } else {
          message.style.color = "red";
          message.innerText = data.message || "Đổi mật khẩu thất bại.";
        }
      })
      .catch(() => {
        message.style.color = "red";
        message.innerText = "Lỗi kết nối máy chủ.";
      });
    }