// ✅ Gửi thông tin cập nhật
function saveSecurity() {
  const name = document.getElementById("name").value.trim();
  const phone_number = document.getElementById("phone_number").value.trim();
  const email = document.getElementById("email").value.trim();
  const country = document.getElementById("countryInput").value.trim();
  const username = localStorage.getItem("username");
  const uid = localStorage.getItem("uid");
  const message = document.getElementById("notice");
  const accessToken = localStorage.getItem("accessToken");

  if (!username || !uid || !accessToken) {
    message.style.display = "block";
    message.innerText = window.t ? t("pi_account_error") : "⚠️ Phiên đăng nhập quá hạn, vui lòng đăng nhập lại.";
    return;
  }

  if (!country || !name || !phone_number || !email) {
    message.style.display = "block";
    message.innerText = window.t ? t("please_update_info") : "⚠️ Vui lòng nhập đầy đủ thông tin.";
    return;
  }

  fetch("https://api.onlypi.me/server/payofpi/api/security", {
    method: "POST",
    headers: {
		"Content-Type": "application/json"
	},
	body: JSON.stringify({
		username,
		uid,
		accessToken,
		name,
		phone_number,
		email,
		country
	})
  })
  .then(async res => {
	const data = await res.json().catch(() => ({}));

	if (!res.ok || !data.success) {
		throw new Error(
			data.error || data.message || `Lỗi HTTP ${res.status}`
		);
	}

	document.getElementById("successModal").style.display = "block";
  })
  .catch(err => {
	console.error("❌ Lỗi lưu thông tin:", err);

	message.style.display = "block";
	message.innerText = "❌ " + err.message;
  });
}
