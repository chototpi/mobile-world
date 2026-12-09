Pi.init({ version: "2.0", sandbox: false });

const scopes = ["username", "payments"];

Pi.authenticate(scopes).then(auth => {
  const username = auth.user.username;
  const uid = auth.user.uid;
  const accessToken = auth.accessToken;

  localStorage.setItem("username", username);
  localStorage.setItem("uid", uid);
  localStorage.setItem("accessToken", accessToken);

  console.log("✅ Đăng nhập thành công:", { username, uid });
}).catch(err => {
  console.error("❌ Đăng nhập thất bại:", err);
});