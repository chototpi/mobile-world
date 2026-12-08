  document.addEventListener("DOMContentLoaded", function () {
    const displayEl = document.getElementById("username");
    const linked = localStorage.getItem("linked-username");
    const pi = localStorage.getItem("username");

    displayEl.innerText = linked || pi || "Ẩn danh";
  });
