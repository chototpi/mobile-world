  function logout() {
    const piUser = localStorage.getItem("username");
    if (piUser) {
      alert("Đã đang xuất");
    }

    // Xoá toàn bộ localStorage và sessionStorage
    localStorage.clear();
    sessionStorage.clear();

    // Xoá cache nếu dùng Service Worker
    if ('caches' in window) {
      caches.keys().then(function(names) {
        for (let name of names) caches.delete(name);
      });
    }

    // Chuyển về trang đăng nhập
    window.location.href = "account.html";
  }
