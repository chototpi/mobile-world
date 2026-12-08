  function showContent(section) {
    document.getElementById('privacy').style.display = 'none';
    document.getElementById('terms').style.display = 'none';
    document.getElementById(section).style.display = 'block';
  }

  // Mặc định hiển thị điều khoản dịch vụ khi tải trang
  window.onload = function () {
    showContent('terms');
  }
