window.addEventListener("DOMContentLoaded", () => {
  const accessToken = localStorage.getItem("accessToken");
  const isPiBrowser = /PiBrowser/i.test(navigator.userAgent);

  // 👉 Nếu không phải Pi Browser thì chuyển sang Pi Browser luôn
  if (!isPiBrowser) {
    window.location.href = "pi://payofpi.click/account.html";
    return;
  }

  // 👉 Nếu là Pi Browser nhưng chưa có accessToken thì cũng chuyển
  if (!accessToken || accessToken === "null" || accessToken === "undefined" || accessToken.trim() === "") {
    window.location.href = "pi://payofpi.click/account.html";
  } else {
    document.getElementById("postTypeContent").style.display = "block";
  }
});
