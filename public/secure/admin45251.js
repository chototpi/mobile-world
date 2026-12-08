async function verifyAccessToken() {

  const accessToken = localStorage.getItem("accessToken");

  if (!accessToken) {
    alert("Không có accessToken");
    return false;
  }

  try {

    const res = await fetch(
      "https://api.onlypi.me/server/payofpi/api/verify-token",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    const json = await res.json();

    alert(JSON.stringify(json));

    if (!json.success || !json.isAdmin) {
      throw new Error("Không phải admin");
    }

    const el = document.getElementById("username");

    if (el) {
      el.innerText = json.username;
    }

    return true;

  } catch (err) {

    alert(err.message);

    return false;
  }
}