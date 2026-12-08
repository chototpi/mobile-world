function updateUserUI() {
  const username = localStorage.getItem("username");

  const loginBox = document.getElementById("loginBox");
  const userBox = document.getElementById("userBox");
  const usernameEl = document.getElementById("username");

  if (username) {
    if (loginBox) loginBox.style.display = "none";
    if (userBox) userBox.style.display = "block";
    if (usernameEl) usernameEl.innerText = username;
  } else {
    if (loginBox) loginBox.style.display = "block";
    if (userBox) userBox.style.display = "none";
  }
}

Pi.init({
  version: "2.0",
  sandbox: false
});

function onIncompletePaymentFound(payment) {
  console.log("⚠️ Incomplete payment:", payment);
}

async function signIn() {

  try {

    console.log("🔥 Start login");

    const auth = await Pi.authenticate(
      ["username", "payments"],
      onIncompletePaymentFound
    );

    console.log("✅ AUTH:", auth);

    if (!auth?.accessToken) {
      alert("Không lấy được accessToken");
      return;
    }

    console.log("🔥 Calling backend signin...");

    const res = await fetch(
      "https://api.onlypi.me/server/payofpi/api/signin",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          accessToken: auth.accessToken
        })
      }
    );

    console.log("🔥 HTTP STATUS:", res.status);

    const text = await res.text();

    console.log("🔥 RAW RESPONSE:", text);

    let data;

    try {
      data = JSON.parse(text);
    } catch (e) {

      console.error("❌ JSON parse fail");

      alert(
        "Server không trả JSON\n\n" +
        text.substring(0, 300)
      );

      return;
    }

    console.log("🔥 JSON:", data);

    if (!res.ok) {

      alert(
        data.error ||
        data.message ||
        "Verify thất bại"
      );

      return;
    }

    localStorage.setItem(
      "username",
      auth.user.username
    );

    localStorage.setItem(
      "uid",
      auth.user.uid
    );

    localStorage.setItem(
      "accessToken",
      auth.accessToken
    );

    console.log("✅ Login success");
	  
	updateUserUI();
	loadBuyPiHistory();
	fetchPiPrice();
	  
  } catch (err) {

    console.error("❌ Auth error:", err);

    alert(
      "Login error:\n\n" +
      (err.message || JSON.stringify(err))
    );
  }
}

updateUserUI();
