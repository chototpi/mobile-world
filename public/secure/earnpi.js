let username = localStorage.getItem("pi-username");
let uid = localStorage.getItem("uid");
let accessToken = localStorage.getItem("accessToken");
let hasCheckedIn = false;

if (username) {
  document.getElementById("username").innerText = username;
}

function log(msg) {
  document.getElementById("log").innerHTML += msg + "<br>";
}

// ✅ Điểm danh có xác minh token
async function checkIn() {
  if (!accessToken || accessToken.length < 10) {
    return alert("⚠️ Vui lòng sử dụng trình duyệt Pi Browser");
  }

  if (!username || !uid) return log("❌ Bạn chưa đăng nhập!");

  try {
    const isReady = await Pi.Ads.isAdReady("rewarded");
    if (!isReady.ready) await Pi.Ads.requestAd("rewarded");

    const result = await Pi.Ads.showAd("rewarded");

    if (result.result === "AD_REWARDED") {
      const res = await fetch("/wallet-backend/api/checkin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + accessToken
        },
        body: JSON.stringify({ uid, username })
      });

      const json = await res.json();
      if (json.success) {
        log("✅ Điểm danh thành công! +1 point");
        hasCheckedIn = true;
        loadSummary();
      } else {
        log("❌ " + json.message);
        if (json.message?.includes("đã điểm danh")) {
          hasCheckedIn = true;
        }
      }
    } else {
      log("⚠️ Bạn đã đóng quảng cáo hoặc chưa xem hết.");
    }
  } catch (err) {
    console.error("❌ Lỗi khi điểm danh:", err);
    log("❌ Không thể hiển thị quảng cáo hoặc kết nối.");
  }
}

// ✅ Xem quảng cáo có xác minh token
async function watchAd() {
  if (!accessToken || accessToken.length < 10) {
    return alert("⚠️ Vui lòng sử dụng trình duyệt Pi Browser");
  }

  if (!username || !uid) return log("❌ Bạn chưa đăng nhập!");

  const resCheck = await fetch("/wallet-backend/api/checkin-status/" + username);
  const data = await resCheck.json();
  if (!data.checked_in) return log("⚠️ Hôm nay bạn chưa điểm danh.");

  try {
    const isReady = await Pi.Ads.isAdReady("rewarded");
    if (!isReady.ready) await Pi.Ads.requestAd("rewarded");

    const result = await Pi.Ads.showAd("rewarded");

    if (result.result === "AD_REWARDED") {
      const ad_token = result.adId;
      const res = await fetch("/wallet-backend/api/watch-ad", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + accessToken
        },
        body: JSON.stringify({ uid, username, ad_token })
      });

      const json = await res.json();
      if (json.success) {
        log(`✅ Xem quảng cáo ${json.watched}/5. Nhận: ${json.earned} Pi`);
        loadSummary();
      } else {
        log("❌ " + json.message);
      }
    } else {
      log("❌ Quảng cáo chưa hoàn tất.");
    }
  } catch (err) {
    log("❌ Không thể hiển thị quảng cáo: " + (err?.message || err));
  }
}

// 🧾 Tải lịch sử claim
async function loadClaimHistory() {
  if (!username) return;

  const res = await fetch(`/wallet-backend/api/my-claims/${username}`);
  const data = await res.json();
  const table = document.getElementById("claim-history");

  if (!data.success || data.claims.length === 0) {
    table.innerHTML = `<tr><td colspan="3">Chưa có yêu cầu nào.</td></tr>`;
    return;
  }

  table.innerHTML = "";
  data.claims.forEach(claim => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${new Date(claim.created_at).toLocaleString()}</td>
      <td>${claim.amount}</td>
      <td class="status-${claim.status}">${claim.status}</td>
    `;
    table.appendChild(row);
  });
}

// 📊 Tổng hợp số dư
async function loadSummary() {
  if (!username) return;

  const res = await fetch("/wallet-backend/api/user-summary/" + username);
  const json = await res.json();
  if (json.success) {
    document.getElementById("points").innerText = json.total_points;
    document.getElementById("pi").innerText = json.total_pi;
    if (json.total_points > 0) hasCheckedIn = true;
  }

  const res2 = await fetch("/wallet-backend/api/withdrawn-total/" + username);
  const json2 = await res2.json();
  if (json2.success) {
    document.getElementById("withdrawn").innerText = json2.withdrawn;
  }
}

function goToWithdraw() {
  window.location.href = "rutpi.html";
}

function goToClaim() {
  window.location.href = "claimpi.html";
}

window.onload = function () {
  loadSummary();
  loadClaimHistory();
};