async function loadUserInfo() {
  const username = localStorage.getItem("username");
  const uid = localStorage.getItem("uid");

  if (!username || !uid) {
    alert("⚠️ Bạn chưa đăng nhập!");
    window.location.href = "me.html";
    return;
  }

  try {
    const res = await fetch(
      `https://api.onlypi.me/server/payofpi/user-security2?username=${encodeURIComponent(username)}&uid=${encodeURIComponent(uid)}`
    );

    const data = await res.json();

    console.log("DATA:", data);

    if (data.success && data.data) {
      document.querySelector("#name span:last-child").textContent =
        data.data.name || "N/A";

      document.querySelector("#phone_number span:last-child").textContent =
        data.data.phone_number || "N/A";

      document.querySelector("#email span:last-child").textContent =
        data.data.email || "N/A";

      document.querySelector("#country span:last-child").textContent =
        data.data.country || "N/A";
    }

  } catch (err) {
    console.error("❌ Lỗi loadUserInfo:", err);
  }
}

function goToUpdateInfo() {
  window.location.href = "updateinfo.html";
}

loadUserInfo();
