const API_BASE = "https://alane-overargumentative-candy.ngrok-free.dev/verify-user/api";

// Lấy thông tin user
const uid = localStorage.getItem("uid");
const username = localStorage.getItem("username");

if (!uid || !username) {
  alert("⚠️ Vui lòng đăng nhập trước!");
}

let currentType = "";
let currentStream = null;

const popup = document.getElementById("cameraPopup");
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");

/* ================================
   📸 MỞ CAMERA KHÔNG MÉO ẢNH
================================ */
async function openCamera(type) {
  currentType = type;

  document.getElementById("cameraTitle").innerText =
    type === "selfie"
      ? "📷 Chụp ảnh Selfie"
      : type === "front"
      ? "📷 Chụp mặt trước giấy tờ"
      : "📷 Chụp mặt sau giấy tờ";

  popup.style.display = "flex";

  // UI
  document.getElementById("btnCapture").style.display = "inline-block";
  document.getElementById("btnRetake").style.display = "none";
  document.getElementById("btnUse").style.display = "none";
  canvas.style.display = "none";
  video.style.display = "block";

  // Dừng camera cũ nếu đang chạy
  if (currentStream) {
    currentStream.getTracks().forEach(t => t.stop());
    currentStream = null;
  }

  const facingMode = type === "selfie" ? "user" : "environment";

  try {
    currentStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: facingMode },
        width: { ideal: 1280 },
        height: { ideal: 1280 }
      },
      audio: false
    }).catch(async () => {
      return await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    });

    video.srcObject = currentStream;

    await video.play();

  } catch (err) {
    alert("❌ Không thể mở camera: " + err.message);
    closeCamera();
  }
}

/* ================================
   📌 CHỤP ẢNH GIỮ NGUYÊN TỶ LỆ
================================ */
document.getElementById("btnCapture").onclick = () => {
  const ctx = canvas.getContext("2d");

  // Lấy độ phân giải thật của camera
  const w = video.videoWidth;
  const h = video.videoHeight;

  canvas.width = w;
  canvas.height = h;

  ctx.drawImage(video, 0, 0, w, h);

  // UI
  video.style.display = "none";
  canvas.style.display = "block";
  document.getElementById("btnCapture").style.display = "none";
  document.getElementById("btnRetake").style.display = "inline-block";
  document.getElementById("btnUse").style.display = "inline-block";
};

/* ================================
   🔄 CHỤP LẠI
================================ */
document.getElementById("btnRetake").onclick = () => {
  video.style.display = "block";
  canvas.style.display = "none";

  document.getElementById("btnCapture").style.display = "inline-block";
  document.getElementById("btnRetake").style.display = "none";
  document.getElementById("btnUse").style.display = "none";
};

/* ================================
   📤 LƯU ẢNH
================================ */
document.getElementById("btnUse").onclick = () => {
  const dataURL = canvas.toDataURL("image/jpeg", 0.9);

  localStorage.setItem(`kyc_${currentType}`, dataURL);
  const preview = document.getElementById(`preview-${currentType}`);

  preview.src = dataURL;
  preview.style.display = "block";

  closeCamera();
};

/* ================================
   ❌ ĐÓNG CAM
================================ */
document.getElementById("btnClose").onclick = closeCamera;
function closeCamera() {
  popup.style.display = "none";
  if (currentStream) currentStream.getTracks().forEach(t => t.stop());
}

/* ================================
   🔧 BASE64 → BLOB
================================ */
function dataURLtoBlob(dataurl) {
  const arr = dataurl.split(",");
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  const len = bstr.length;
  const u8arr = new Uint8Array(len);
  for (let i = 0; i < len; i++) u8arr[i] = bstr.charCodeAt(i);
  return new Blob([u8arr], { type: mime });
}

/* ================================
   🚀 GỬI KYC LÊN SERVER
================================ */
let isSubmittingKYC = false;

async function submitKYC() {
  if (isSubmittingKYC) return; 
  isSubmittingKYC = true;

  const submitBtn = document.getElementById("submitKYCBtn");
  if (submitBtn) submitBtn.disabled = true;

  // Lấy dữ liệu
  const full_name = document.getElementById("full_name").value.trim();
  const id_type = document.getElementById("id_type").value;
  const id_number = document.getElementById("id_number").value.trim();

  const birth_date = document.getElementById("birth_date")?.value.trim() || "";
  const phone = document.getElementById("phone")?.value.trim() || "";
  const email = document.getElementById("email")?.value.trim() || "";
  const address = document.getElementById("address")?.value.trim() || "";
  const id_expiry = document.getElementById("id_expiry")?.value.trim() || "";
  const country = document.getElementById("countryInput")?.value.trim() || "";

  const front = localStorage.getItem("kyc_front");
  const back = localStorage.getItem("kyc_back");
  const selfie = localStorage.getItem("kyc_selfie");

  // ⚠️ Kiểm tra trường bắt buộc
  if (!uid || !username) {
    alert("⚠️ Missing UID or username. Please reload the page.");
    resetSubmit();
    return;
  }

  if (!country) {
    alert(window.i18n?.kyc_country_required || "⚠️ Please select your country.");
    resetSubmit();
    return;
  }

  if (!birth_date) {
    alert(window.i18n?.kyc_birthdate_required || "⚠️ Please enter your date of birth.");
    resetSubmit();
    return;
  }

  if (!address) {
    alert(window.i18n?.kyc_address_required || "⚠️ Please enter your residential address.");
    resetSubmit();
    return;
  }

  if (!full_name || !id_type || !id_number) {
    alert(window.i18n?.kyc_required_fields || "⚠️ Please fill in all required identification fields.");
    resetSubmit();
    return;
  }

  if (!front || !back || !selfie) {
    alert(window.i18n?.kyc_missing_photos || "⚠️ You must capture all 3 photos before submitting KYC.");
    resetSubmit();
    return;
  }

  // Tạo formData
  const formData = new FormData();
  formData.append("uid", uid);
  formData.append("username", username);
  formData.append("full_name", full_name);
  formData.append("birth_date", birth_date);
  formData.append("phone", phone);
  formData.append("email", email);
  formData.append("address", address);
  formData.append("country", country);
  formData.append("id_type", id_type);
  formData.append("id_number", id_number);
  formData.append("id_expiry", id_expiry);

  formData.append("id_front", dataURLtoBlob(front), "front.jpg");
  formData.append("id_back", dataURLtoBlob(back), "back.jpg");
  formData.append("selfie", dataURLtoBlob(selfie), "selfie.jpg");

  try {
    const res = await fetch(`${API_BASE}/submit-kyc`, {
      method: "POST",
      body: formData
    });

    if (!res.ok) {
      const text = await res.text();
      alert((window.i18n?.kyc_server_error || "❌ Server error") + ` (${res.status})`);
      throw new Error(text);
    }

    const data = await res.json();

    if (data.success) {
      alert(window.i18n?.kyc_submit_success || "✅ KYC submitted successfully! Awaiting approval.");
      ["kyc_front", "kyc_back", "kyc_selfie"].forEach(k => localStorage.removeItem(k));
      window.location.href = "account.html";
    } else {
      alert(
        (window.i18n?.kyc_submit_failed || "❌ KYC submission failed: ") +
        (data.error || window.i18n?.kyc_unknown_error || "Unknown error")
      );
    }

  } catch (err) {
    console.error("❌ Fetch error:", err);
    alert(
      (window.i18n?.kyc_network_error || "❌ Cannot connect to server") +
      ": " + err.message
    );

  } finally {
    resetSubmit();
  }
}

// Hàm reset
function resetSubmit() {
  isSubmittingKYC = false;
  const submitBtn = document.getElementById("submitKYCBtn");
  if (submitBtn) submitBtn.disabled = false;
}