    let username = localStorage.getItem("username") || "";
  let uid = localStorage.getItem("uid") || "";

  // Nếu chưa có uid / username thì authenticate
  if (!username || !uid) {
    const scopes = ["username", "payments"];

    Pi.authenticate(scopes, () => {})
      .then(auth => {
        if (!auth || !auth.user) return;

        const username = auth.user.username;
        const uid = auth.user.uid;
        const accessToken = auth.accessToken;

        localStorage.setItem("username", username);
        localStorage.setItem("uid", uid);
        /* Pi accessToken is held server-side in the HttpOnly session. */

        console.log("✅ Đăng nhập thành công, reload trang…");

        // 🔄 Reload sau login (đợi 1 tick để chắc chắn storage đã ghi)
        setTimeout(() => {
          window.location.reload();
        }, 100);
      })
      .catch(err => {
        console.error("❌ Auth error:", err);
      });
  }
