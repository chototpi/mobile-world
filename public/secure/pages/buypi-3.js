(async () => {
  const username = localStorage.getItem("username");
  const uid = localStorage.getItem("uid");
  if (!username || !uid) {
    console.warn(window.i18n?.login_required || "⚠️ Vui lòng đăng nhập Pi trước khi thanh toán.");
    //window.location.href = "account.html";
    return;
  }

  try {
    const res = await fetch(`https://api.onlypi.me/server/payofpi/api/history-buypi?username=${username}&uid=${uid}`);
    const data = await res.json();

    if (data.success && data.history) {
      // Đếm số giao dịch bị từ chối trong hôm nay
      const today = new Date().toISOString().slice(0, 10);
      const rejectedToday = data.history.filter(tx => 
        tx.admin_status === "rejected" &&
        tx.created_at.startsWith(today)
      ).length;

      if (rejectedToday >= 3) {
        alert(window.i18n.buypi_rejected_limit);
        window.location.href = "assets.html";
        return;
      }
    }
  } catch (err) {
    console.warn("⚠️ ERROR", err);
  }
})();
