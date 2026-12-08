async function verifyAccessToken() {

  const accessToken = localStorage.getItem("accessToken");

  if (!accessToken) {
    window.location.href = "me.html";
    return false;
  }

  try {

    const res = await fetch(
      "https://api.onlypi.me/server/payofpi/api/verify-admin",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    const json = await res.json();

    if (!res.ok || !json.success || !json.user) {
      throw new Error(
        json.error || "Không có quyền admin"
      );
    }

    // Lấy thông tin admin thật từ Pi API
    document.getElementById("username").innerText =
      json.user.username;

    localStorage.setItem("uid", json.user.uid);

    return true;

  } catch (err) {

    console.error("ADMIN VERIFY ERROR:", err);

    window.location.href = "me.html";

    return false;
  }
}


document.addEventListener("DOMContentLoaded", async () => {

  document.body.style.display = "none";

  const ok = await verifyAccessToken();

  if (!ok) return;

  document.body.style.display = "block";

});