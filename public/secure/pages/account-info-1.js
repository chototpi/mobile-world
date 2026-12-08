  document.addEventListener("DOMContentLoaded", function () {
    const usernameEl = document.getElementById("username");
    const uidEl = document.getElementById("uid");

    const linked = localStorage.getItem("linked-username");
    const pi = localStorage.getItem("username");
    const uid = localStorage.getItem("uid");
    const accessToken = localStorage.getItem("accessToken");

    usernameEl.innerText = linked || pi || "Ẩn danh";
    uidEl.innerText = uid || "N/A"; // ✅ hiển thị UID
  });
