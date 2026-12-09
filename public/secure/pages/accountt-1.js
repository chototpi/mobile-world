/* ===============================
   INIT PI SDK
================================ */
Pi.init({
  version: "2.0",
  sandbox: false
});

/* ===============================
   ALWAYS AUTHENTICATE
   (KHÔNG CHECK localStorage)
================================ */
(async function () {
  try {
    console.log("🔐 Pi authenticate start...");

    const scopes = ["username", "payments"];
    const auth = await Pi.authenticate(scopes);

    if (!auth || !auth.user) {
      console.error("❌ Auth invalid:", auth);
      return;
    }

    const username = auth.user.username;
    const uid = auth.user.uid;
    const accessToken = auth.accessToken;

    localStorage.setItem("username", username);
    localStorage.setItem("uid", uid);
    /* Pi accessToken is held server-side in the HttpOnly session. */

    console.log("✅ Pi login success:", {
      username,
      uid,
      scopes
    });

    console.log("🔄 Reload page to continue flow...");
    location.reload();

  } catch (err) {
    console.error("❌ Pi authenticate error:", err);
  }
})();
