(function() {
  // ⚙️ Hàm hiển thị form
  function showSecurityForm() {
    const piUsername = localStorage.getItem("username");
    const uid = localStorage.getItem("uid");
    const accessToken = localStorage.getItem("accessToken");
    const form = document.getElementById("security-form");
    const message = document.getElementById("notice");

    console.log("🔍 Kiểm tra thông tin đăng nhập:", { piUsername, uid, accessToken });

    // ✅ Nếu có đủ thông tin đăng nhập
    if (piUsername && uid && accessToken) {
      form.style.display = "block";
      message.style.display = "none";
      document.getElementById("username").innerText = piUsername;
    } 
    // ❌ Nếu thiếu thông tin
    else {
      form.style.display = "none";
      message.style.display = "block";
      message.innerText = (window.t ? t("update_info_notice") : "⚠️ Vui lòng đăng nhập để cập nhật thông tin.");
    }
  }

  // ✅ Gắn callback để gọi lại khi ngôn ngữ sẵn sàng
  window.onLanguageLoaded = showSecurityForm;

  // ✅ Dự phòng nếu callback không được gọi
  document.addEventListener("DOMContentLoaded", () => {
    // Chờ 1 giây để localStorage sẵn sàng
    setTimeout(() => {
      const form = document.getElementById("security-form");
      // form vẫn bị ẩn thì mới ép hiển thị
      if (form && (form.style.display === "" || form.style.display === "none")) {
        console.warn("⚠️ onLanguageLoaded chưa được gọi → ép khởi động hiển thị form...");
        showSecurityForm();
      }
    }, 1000);
  });
})();
