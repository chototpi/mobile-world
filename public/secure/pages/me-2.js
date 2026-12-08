const API_URL = "https://payofpi.click/wallet-backend-v2/api";
const avatarImg = document.getElementById("userAvatar");
const avatarInput = document.getElementById("avatarInput");
const DEFAULT_AVATAR =
    avatarImg?.src || "/assets/avatar-default.png";

// =====================================
// 🖼️ LOAD AVATAR
// =====================================
async function loadAvatar(force = false) {
    if (!avatarImg) return;
    const username =
        localStorage.getItem("username");

    // Chưa đăng nhập
    if (!username) {
        avatarImg.src = DEFAULT_AVATAR;
        return;
    }

    try {
        const res = await fetch(
            `${API_URL}/get-avata/${encodeURIComponent(username)}?t=${Date.now()}`,
            {
                cache: "no-store"
            }
        );

        const data = await res.json();
        if (data.success && data.avatar) {
            avatarImg.src = data.avatar;
					
        } else if (force) {
            avatarImg.src = DEFAULT_AVATAR;
        }

    } catch (err) {
        console.warn(
            "⚠️ Không thể tải avatar:",
            err
        );

        if (force) {
            avatarImg.src = DEFAULT_AVATAR;
        }
    }
}

/* =========================
   1️⃣ Click avatar → chọn ảnh
========================= */
avatarImg.addEventListener("click", () => {
  avatarInput.click();
});

/* =========================
   2️⃣ Upload avatar
========================= */
avatarInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const base64 = await resizeImage(file, 400);

  // preview ngay
  avatarImg.src = base64;

  if (!userUid || !userName) {
    alert("⚠️ Vui lòng đăng nhập lại trước khi tải ảnh!");
    avatarImg.src = DEFAULT_AVATAR;
    return;
  }

  if (!confirm("Bạn có muốn lưu ảnh này làm ảnh đại diện?")) {
    avatarImg.src = DEFAULT_AVATAR;
    return;
  }

  try {
    const res = await fetch(`${API_URL}/upload-avata`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        uid: userUid,
        username: userName,
        avatar: base64
      })
    });

    const data = await res.json();
    if (!data.success) {
      alert("❌ Không thể lưu ảnh!");
      loadAvatar(true);
    }
  } catch (err) {
    alert("❌ Không thể kết nối máy chủ!");
    loadAvatar(true);
  }
});

// =====================================
// 🖼️ LOAD LẦN ĐẦU
// =====================================
document.addEventListener(
    "DOMContentLoaded",
    () => {
        if (avatarImg) {
            avatarImg.src =
                DEFAULT_AVATAR;
        }

        loadAvatar(true);
    }
);

// =====================================
// 🔙 BACK / FORWARD
// =====================================

window.addEventListener(
    "pageshow",
    (event) => {
        if (event.persisted) {
            loadAvatar(true);
        }
    }
);

// =====================================
// 🖼️ RESIZE IMAGE
// =====================================
function resizeImage(file, maxSize = 400) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
      const canvas = document.createElement("canvas");
        let { width, height } = img;

        if (width > height && width > maxSize) {
          height *= maxSize / width;
          width = maxSize;
        } else if (height > maxSize) {
          width *= maxSize / height;
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}
