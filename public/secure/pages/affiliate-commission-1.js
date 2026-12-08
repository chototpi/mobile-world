const API_BASE = "https://api.onlypi.me/server/payofpi/api/affiliate/commission";
let selectedPeriod = "all";
let currentPage = 1;
let hasMore = false;
let availableBalance = "0";

function formatPi(value) {
  const number = Number(value || 0);
  return Number.isFinite(number) ? number.toFixed(4) : "0.0000";
}
function formatBalances(value) {
  const number = Number(value || 0);
  return Number.isFinite(number) ? number.toFixed(7) : "0.0000000";
}
function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
}
function getToken() {
  return localStorage.getItem("accessToken");
}
async function postApi(path, payload) {
  const accessToken = getToken();
  if (!accessToken) throw new Error("Bạn chưa đăng nhập Pi hoặc phiên đăng nhập đã hết hạn.");
  const response = await fetch(API_BASE + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, accessToken })
  });
  const data = await response.json();
  if (!response.ok || !data.success) throw new Error(data.error || "Yêu cầu không thành công.");
  return data;
}
function showMessage(element, text, type) {
  element.className = "message " + type;
  element.textContent = text;
}
function hideMessage(element) {
  element.className = "message";
  element.textContent = "";
}

async function loadSummary() {
  const box = document.getElementById("summaryMessage");
  hideMessage(box);
  try {
    const data = await postApi("/summary", { period: selectedPeriod });
    availableBalance = data.available_balance || "0";
    document.getElementById("availableBalance").textContent = formatBalances(availableBalance);
    document.getElementById("periodCommission").textContent = formatPi(data.stats.total_commission);
    document.getElementById("periodTransactions").textContent = Number(data.stats.total_transactions || 0).toLocaleString("vi-VN");
    document.getElementById("periodRefs").textContent = Number(data.stats.total_refs || 0).toLocaleString("vi-VN");
    document.getElementById("periodClaimed").textContent = formatPi(data.stats.claimed_commission);
    document.getElementById("claimButton").disabled = Number(availableBalance) <= 0;
  } catch (error) {
    showMessage(box, "Không thể tải thống kê: " + error.message, "error");
  }
}
async function loadCommissionList(page = 1) {
  const loading = document.getElementById("listLoading");
  const empty = document.getElementById("listEmpty");
  const errorBox = document.getElementById("listError");
  const rows = document.getElementById("commissionRows");
  const pagination = document.getElementById("pagination");
  loading.style.display = "block";
  empty.style.display = "none";
  errorBox.style.display = "none";
  pagination.style.display = "none";
  rows.replaceChildren();
  try {
    const data = await postApi("/list", { period: selectedPeriod, page });
    currentPage = data.page;
    hasMore = data.hasMore;
    loading.style.display = "none";
    if (!data.commissions || data.commissions.length === 0) {
      empty.style.display = "block";
      return;
    }
    data.commissions.forEach(item => {
      const tr = document.createElement("tr");
      const values = [
        formatDate(item.created_at),
        "@" + (item.referred_username || item.referred_uid || "Không rõ"),
        formatPi(item.purchase_amount),
        Number(item.commission_rate || 0) + "%",
        formatPi(item.commission_amount)
      ];
      values.forEach(value => {
        const td = document.createElement("td");
        td.textContent = value;
        tr.appendChild(td);
      });
      const statusTd = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "status " + item.status;
      badge.textContent = item.status === "available" ? "Khả dụng" :
        item.status === "paid" ? "Đã claim" : "Đã hoàn tác";
      statusTd.appendChild(badge);
      tr.appendChild(statusTd);
      rows.appendChild(tr);
    });
    pagination.style.display = "flex";
    document.getElementById("pageInfo").textContent = "Trang " + currentPage;
    document.getElementById("prevPage").disabled = currentPage <= 1;
    document.getElementById("nextPage").disabled = !hasMore;
  } catch (error) {
    loading.style.display = "none";
    errorBox.style.display = "block";
    errorBox.textContent = "Không thể tải lịch sử: " + error.message;
  }
}
async function refreshPage() {
  await Promise.all([loadSummary(), loadCommissionList(1)]);
}
document.getElementById("periodButtons").addEventListener("click", event => {
  const button = event.target.closest("button[data-period]");
  if (!button) return;
  selectedPeriod = button.dataset.period;
  currentPage = 1;
  document.querySelectorAll(".period-btn").forEach(item => item.classList.toggle("active", item === button));
  refreshPage();
});
document.getElementById("prevPage").addEventListener("click", () => {
  if (currentPage > 1) loadCommissionList(currentPage - 1);
});
document.getElementById("nextPage").addEventListener("click", () => {
  if (hasMore) loadCommissionList(currentPage + 1);
});

const modal = document.getElementById("claimModal");
document.getElementById("claimButton").addEventListener("click", () => {
  if (Number(availableBalance) <= 0) return;
  document.getElementById("confirmAmount").textContent = formatBalances(availableBalance);
  modal.style.display = "flex";
});
document.getElementById("cancelClaim").addEventListener("click", () => modal.style.display = "none");
modal.addEventListener("click", event => { if (event.target === modal) modal.style.display = "none"; });

document.getElementById("confirmClaim").addEventListener("click", async () => {
  const button = document.getElementById("confirmClaim");
  const message = document.getElementById("claimMessage");
  button.disabled = true;
  button.textContent = "Đang xử lý...";
  try {
    const data = await postApi("/claim", {});
    modal.style.display = "none";
    showMessage(message, "Claim thành công! " + formatPi(data.claimed_amount) + " Pi đã được chuyển vào tài sản Pay Of Pi của bạn.", "success");
    await refreshPage();
  } catch (error) {
    showMessage(message, "Claim chưa thành công: " + error.message, "error");
  } finally {
    button.disabled = false;
    button.textContent = "Xác nhận Claim";
  }
});

document.addEventListener("DOMContentLoaded", refreshPage);
