        document.addEventListener("DOMContentLoaded", function () {
        const displayEl = document.getElementById("username");
        const linked = localStorage.getItem("linked-username");
        const pi = localStorage.getItem("username");
        if (displayEl) {
          displayEl.innerText = linked || pi || "Ẩn danh";
        }
      });
