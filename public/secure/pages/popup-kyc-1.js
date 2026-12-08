    const API_BASE = "https://payofpi.click/payment-backend/api-proxy";
    const FILE_BASE = "https://payofpi.click/payment-backend/api-proxy";
    const uid = new URLSearchParams(window.location.search).get("uid");
    const admin_user = localStorage.getItem("username") || "admin";

    let images = [];
    let currentIndex = 0;

    // 🧩 Tải thông tin KYC theo UID
    async function loadKycDetail() {
      try {
        const res = await fetch(`${API_BASE}/list-kyc`);
        const data = await res.json();
        const record = (data.list || []).find(k => k.uid === uid);
        if (!record) {
          document.body.innerHTML = "<p style='padding:20px;'>Không tìm thấy hồ sơ KYC.</p>";
          return;
        }

        function formatDate(dateStr) {
          if (!dateStr) return "-";
          try {
          const date = new Date(dateStr);
          return date.toLocaleDateString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            timeZone: "Asia/Ho_Chi_Minh"
            });
          } catch {
            return dateStr;
          }
        }

        images = [
          `${FILE_BASE}${record.id_front_url}`,
          `${FILE_BASE}${record.id_back_url}`,
          `${FILE_BASE}${record.selfie_url}`
        ].filter(Boolean);

        document.getElementById("kycImage").src = images[0];
        updateArrows();

        document.getElementById("kyc-detail").innerHTML = `
          <div class="info-item"><strong>Username:</strong> ${record.username}</div>
          <div class="info-item"><strong>Loại ID:</strong> ${record.id_type}</div>
          <div class="info-item"><strong>Sô ID:</strong> ${record.id_number}</div>
          <div class="info-item"><strong>Họ và tên:</strong> ${record.full_name || "-"}</div>
          <div class="info-item"><strong>Ngày sinh:</strong> ${formatDate(record.birth_date)}</div>
          <div class="info-item"><strong>Quốc gia:</strong> ${record.country || "-"}</div>
          <div class="info-item"><strong>Địa chỉ:</strong> ${record.address}</div>          
          <div class="info-item"><strong>Ngày cập nhật:</strong> ${formatDate(record.updated_at)}</div>
        `;
      } catch (err) {
        alert("❌ Lỗi tải chi tiết KYC: " + err.message);
      }
    }

    // 🖼️ Chuyển ảnh
    function changeImage(direction) {
      if (images.length <= 1) return;
      currentIndex = (currentIndex + direction + images.length) % images.length;
      const img = document.getElementById("kycImage");
      img.style.opacity = 0;
      img.style.transform = "scale(0.95)";
      setTimeout(() => {
        img.src = images[currentIndex];
        img.style.opacity = 1;
        img.style.transform = "scale(1)";
        updateArrows();
      }, 200);
    }

    // Ẩn/hiện mũi tên
    function updateArrows() {
    document.getElementById("prevBtn").style.display = images.length > 1 ? "block" : "none";
      document.getElementById("nextBtn").style.display = images.length > 1 ? "block" : "none";
    }

    // Đóng popup
    function closePopup() {
      window.parent.postMessage({ action: "closePopup" }, "*");
    }

    // Quay lại trang admin-kyc.html
    function goBackAdmin() {
      window.parent.postMessage({ action: "closePopup" }, "*");
      window.location.href = "admin-kyc.html";
    }

    // Cập nhật trạng thái
    async function updateStatus(status) {
      if (!confirm(`Bạn có chắc muốn ${status === 'approved' ? 'duyệt' : 'từ chối'} KYC này?`)) return;
      try {
        const res = await fetch(`https://cramp-broadside-groggily.ngrok-free.dev/verify-user/api/approve-kyc`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid, status, admin_user })
        });
        const data = await res.json();
        if (data.success) {
          alert(data.message);
          window.parent.postMessage({ action: "refreshKYCList" }, "*");
          setTimeout(() => closePopup(), 600);
        } else {
          alert("❌ " + (data.error || "Lỗi không xác định"));
        }
      } catch (err) {
        alert("❌ Không thể gửi yêu cầu: " + err.message);
      }
    }

    document.getElementById("approveBtn").onclick = () => updateStatus("approved");
    document.getElementById("rejectBtn").onclick = () => updateStatus("rejected");

    loadKycDetail();
