let countdownInterval;

function showCountdown(totalSeconds) {
  // Xóa popup cũ nếu tồn tại
  removeCountdown(false); // false = không reload khi auto xoá

  // Tạo overlay
  const overlay = document.createElement("div");
  overlay.id = "countdownOverlay";

  // Tạo box chính
  const box = document.createElement("div");
  box.id = "countdownBox";
  box.innerHTML = `
      <h3>⏳ Giao dịch đang xử lý</h3>
      <p>Vui lòng chờ ứng dụng xác nhận giao dịch của bạn. Hết thời hạn 10 phút sẽ tự động hủy và hoàn Pi để bạn thực hiện thanh toán bằng cách khác.</p>
      <div id="countdownTimer">00:00</div>
      <button id="countdownClose">Đóng</button>
  `;

  overlay.appendChild(box);
  document.body.appendChild(overlay);

  // Nút đóng popup
  document.getElementById("countdownClose").onclick = () => removeCountdown(true);

  // Bắt đầu đếm ngược
  function updateTimer() {
    if (totalSeconds <= 0) {
      clearInterval(countdownInterval);
      document.getElementById("countdownTimer").innerText = "00:00";
      return;
    }

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    document.getElementById("countdownTimer").innerText =
      `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    totalSeconds--;
  }

  updateTimer();
  countdownInterval = setInterval(updateTimer, 1000);
}

// Xóa popup
function removeCountdown(shouldReload = false) {
  clearInterval(countdownInterval);

  const el = document.getElementById("countdownOverlay");
  if (el) el.remove();

  // Reload trang nếu admin bấm "Đóng"
  if (shouldReload) {
    location.reload();
  }
}
