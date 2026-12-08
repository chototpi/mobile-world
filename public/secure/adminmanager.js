let globalStats = null; // 🟣 Khai báo biến toàn cục lưu dữ liệu thống kê

async function loadPiBalanceAd(address) {
  try {
    const accRes = await fetch(`https://api.mainnet.minepi.com/accounts/${address}`);
    const accData = await accRes.json();
    const available = parseFloat(accData.balances.find(b => b.asset_type === "native").balance);

    const claimRes = await fetch(`https://api.mainnet.minepi.com/claimable_balances?claimant=${address}`);
    const claimData = await claimRes.json();
    const locked = claimData._embedded?.records
      ?.filter(r => r.asset === "native")
      ?.reduce((sum, r) => sum + parseFloat(r.amount), 0) || 0;

    const total = available + locked;

    document.getElementById("balance").innerText =
      `${total.toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} π`;
  } catch (err) {
    console.error("Lỗi khi lấy số dư ví:", err);
    document.getElementById("balance").innerText = "0.0000 π";
  }
}

async function loadStats() {
    try {
        const res = await fetch(
            "https://api.onlypi.me/server/payofpi/api/statistics?_t=" + Date.now(),
            { cache: "no-store" }
        );

        const json = await res.json();
        const tbody = document.getElementById("statsTable");
        tbody.innerHTML = "";

        if (!json.success) {
            tbody.innerHTML = `<tr><td colspan="6">❌ ${json.error}</td></tr>`;
            return;
        }

        const d = json.data;
        globalStats = d;

        const formatNumber = (num, digits = 2) =>
            Number(num || 0).toLocaleString("vi-VN", {
                minimumFractionDigits: digits,
                maximumFractionDigits: digits
            });

       const last30MarketVolume =
            Number(d.last30_topup_mobile || 0) +
            Number(d.last30_qr_pay || 0) +
            Number(d.last30_card_topup || 0) +
            Number(d.last30_buypi || 0);
      
       const yesterdayMarketVolume =
            Number(d.yesterday_topup_mobile || 0) +
            Number(d.yesterday_qr_pay || 0) +
            Number(d.yesterday_card_topup || 0) +
            Number(d.yesterday_buypi || 0);

        const todayMarketVolume =
            Number(d.today_topup_mobile || 0) +
            Number(d.today_qr_pay || 0) +
            Number(d.today_card_topup || 0) +
            Number(d.today_buypi || 0);

        const todayIncome =
            Number((todayMarketVolume - d.today_buypi) * 165 + d.today_buypi * 194 || 0);

        const yesterdayIncome =
            Number((yesterdayMarketVolume - d.yesterday_buypi) * 165 + d.yesterday_buypi * 194 || 0);

        const last30Income =
            Number((last30MarketVolume - d.last30_buypi) * 165 + d.last30_buypi * 194 || 0);

        tbody.innerHTML = `
      <tr>
        <td>${formatNumber(d.today_topup_mobile)}</td>
        <td>${formatNumber(d.today_qr_pay)}</td>
        <td>${formatNumber(d.today_card_topup)}</td>
        <td>${formatNumber(d.today_buypi)}</td>
        <td>${formatNumber(d.today_deposit_pi)}</td>
        <td>${formatNumber(d.today_withdraw_pi)}</td>
      </tr>
      <tr>
        <td>${formatNumber(d.yesterday_topup_mobile)}</td>
        <td>${formatNumber(d.yesterday_qr_pay)}</td>
        <td>${formatNumber(d.yesterday_card_topup)}</td>
        <td>${formatNumber(d.yesterday_buypi)}</td>
        <td>${formatNumber(d.yesterday_deposit_pi)}</td>
        <td>${formatNumber(d.yesterday_withdraw_pi)}</td>
      </tr>
      <tr>
        <td>${formatNumber(d.last30_topup_mobile)}</td>
        <td>${formatNumber(d.last30_qr_pay)}</td>
        <td>${formatNumber(d.last30_card_topup)}</td>
        <td>${formatNumber(d.last30_buypi)}</td>
        <td>${formatNumber(d.last30_deposit_pi)}</td>
        <td>${formatNumber(d.last30_withdraw_pi)}</td>
      </tr>
      <tr>
        <td>${formatNumber(d.total_topup_mobile)}</td>
        <td>${formatNumber(d.total_qr_pay)}</td>
        <td>${formatNumber(d.total_card_topup)}</td>
        <td>${formatNumber(d.total_buypi)}</td>
        <td>${formatNumber(d.total_deposit_pi)}</td>
        <td>${formatNumber(d.total_withdraw_pi)}</td>
      </tr>
      <tr>
        <td colspan="3">Khối lượng hôm nay</td>
        <td colspan="3">${formatNumber(todayMarketVolume)} π</td>
      </tr>
      <tr>
        <td colspan="3">Khối lượng hôm qua</td>
        <td colspan="3">${formatNumber(yesterdayMarketVolume)} π</td>
      </tr>
      <tr>
        <td colspan="3">Khối lượng 30 ngày qua</td>
        <td colspan="3">${formatNumber(last30MarketVolume)} π</td>
      </tr>
      <tr>
        <td colspan="3">Thu nhập hôm nay</td>
        <td colspan="3">${formatNumber(todayIncome)} đ</td>
      </tr>
      <tr>
        <td colspan="3">Thu nhập hôm qua</td>
        <td colspan="3">${formatNumber(yesterdayIncome)} đ</td>
      </tr>
      <tr>
        <td colspan="3">Thu nhập 30 ngày qua</td>
        <td colspan="3">${formatNumber(last30Income)} đ</td>
      </tr>
      <tr>
        <td colspan="3">Tổng số Pi người dùng</td>
        <td colspan="3">${formatNumber(d.total_balance_pi)} π</td>
      </tr>
      <tr>
        <td colspan="3">Tổng số dư ví</td>
        <td id="balance" colspan="3">Loading...</td>
      </tr>
	  <tr>
        <td colspan="3">Pi In Wallet</td>
        <td id="in_balance" colspan="3">Loading...</td>
      </tr>
	  <tr>
        <td colspan="3">Pi Out Wallet</td>
        <td id="out_balance" colspan="3">Loading...</td>
      </tr>
      <tr>
        <td colspan="3">Số dư Admin</td>
        <td id="diffBalance" colspan="3">Đang tính...</td>
      </tr>      
    `;
    } catch (err) {
        document.getElementById("statsTable").innerHTML =
            `<tr><td colspan="6">❌ ${err.message}</td></tr>`;
    }
}

// Helper: parse số từ chuỗi có thể ở dạng "32.717,4483" (vi-VN) hoặc "32,717.4483" (en-US)
// Trả về Number hoặc NaN nếu không parse được
function parseLocaleNumber(str) {
  if (str === null || str === undefined) return NaN;
  str = String(str).trim();
  if (!str) return NaN;

  // Loại bỏ ký tự pi hoặc chữ
  // Giữ lại dấu số, dấu -, dấu . và dấu ,
  str = str.replace(/[^\d\-,.]/g, "");

  // Nếu chuỗi có cả '.' và ',' thì thường là:
  // - vi-VN: '.' = thousand, ',' = decimal  -> "32.717,4483"
  // - en-US: ',' = thousand, '.' = decimal  -> "32,717.4483"
  const hasDot = str.indexOf(".") !== -1;
  const hasComma = str.indexOf(",") !== -1;

  if (hasDot && hasComma) {
    // quyết định theo vị trí: ký tự bên trái xuất hiện trước ký tự khác
    const lastDot = str.lastIndexOf(".");
    const lastComma = str.lastIndexOf(",");
    // nếu lastDot < lastComma => dot trước comma => dot là thousand, comma là decimal (vi-VN)
    if (lastDot < lastComma) {
      str = str.replace(/\./g, ""); // xóa thousand sep
      str = str.replace(/,/g, "."); // decimal -> dot
      return parseFloat(str);
    } else {
      // dot after comma => comma thousand, dot decimal (en-US)
      str = str.replace(/,/g, ""); // xóa thousand sep
      return parseFloat(str);
    }
  } else if (hasComma && !hasDot) {
    // chỉ có comma -> rất có thể comma là decimal (vi-VN) -> thay bằng dot
    // nhưng có thể comma là thousand nếu string dài; th ường ta coi comma là decimal
    str = str.replace(/,/g, ".");
    return parseFloat(str);
  } else {
    // chỉ có dot or none -> dot treated as decimal (en-US)
    // cũng loại bỏ dấu thousands nếu xuất hiện (ví dụ "32.717" ambiguous but we treat as decimal)
    // best-effort: nếu có nhiều dấu '.' (>=2) thì giả sử dấu '.' là thousand separators
    const dotCount = (str.match(/\./g) || []).length;
    if (dotCount > 1) {
      // xóa tất cả '.' (đều là thousand), chưa có decimal
      str = str.replace(/\./g, "");
      return parseFloat(str);
    }
    // else parse normally
    return parseFloat(str);
  }
}

// Hàm updateDiff đã sửa: đọc total từ globalStats và từ DOM (balance), parse đúng locale, format hiển thị
async function updateDiff() {
  try {
    // globalStats phải có (bạn đã gán trong loadStats -> globalStats = d)
    const d = globalStats;
    if (!d) {
      console.warn("updateDiff: globalStats chưa có, bỏ qua.");
      return;
    }

    const userPi = Number(d.total_balance_pi || 0);

    const balanceEl = document.getElementById("balance");
    const diffEl = document.getElementById("diffBalance");
    if (!balanceEl || !diffEl) {
      console.warn("updateDiff: DOM elements missing");
      return;
    }

    // Lấy chuỗi hiển thị trong #balance, có thể là "32.717,4483 π" hoặc "32,717.4483 π"
    const balanceText = balanceEl.textContent || balanceEl.innerText || "";
    const walletPi = parseLocaleNumber(balanceText);

    if (isNaN(walletPi)) {
      diffEl.textContent = "Chưa có dữ liệu ví";
      diffEl.style.color = "";
      return;
    }

    const diff = walletPi - userPi;

    // Format 2 chữ số thập phân, locale vi-VN
    const formatted = diff.toLocaleString("vi-VN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + " π";

    diffEl.textContent = formatted;

    // Màu: xanh nếu dư dương, đỏ nếu âm, xám nếu 0
    if (diff > 0) {
      diffEl.style.color = "black"; // đen
    } else if (diff < 0) {
      diffEl.style.color = "#b71c1c"; // đỏ
    } else {
      diffEl.style.color = "#666";
    }
  } catch (err) {
    console.error("Lỗi tính hiệu số:", err);
  }
}

// 🟢 Gọi theo trình tự đảm bảo dữ liệu có sẵn trước khi tính
const ADMIN_WALLET =
  "GDUPUHMFPMCE6CF5MU6ESNAYGFZ4TKPJEKQFLHKE4AZIS2IEF5UALQXF";
const IN_WALLET =
  "GAUI2USYXS2N4DIRDPJA7JZRSE52GOD6FBOO7ODMHZ3UARXL5QZO7AAO";
const OUT_WALLET =
  "GDY47MNOPZFW5GN2HR74X4DN6QSWHFYWD7B6IVMFDM5IDCZLB3ZUXHRX";

async function getWalletBalance(address) {
  const res = await fetch(`https://api.mainnet.minepi.com/accounts/${address}`);

  if (!res.ok) {
    throw new Error(`Không lấy được số dư của ${address}`);
  }

  const data = await res.json();

  const native = data.balances.find(
    b => b.asset_type === "native"
  );

  return native ? parseFloat(native.balance) : 0;
}

async function loadPiBalance() {
  try {

    const [inBalance, outBalance] = await Promise.all([
      getWalletBalance(IN_WALLET),
      getWalletBalance(OUT_WALLET)
    ]);

		document.getElementById("in_balance").innerText =
		    `${inBalance.toLocaleString("vi-VN", {
		        minimumFractionDigits: 2,
		        maximumFractionDigits: 2
		    })} π`;
		
		document.getElementById("out_balance").innerText =
		    `${outBalance.toLocaleString("vi-VN", {
		        minimumFractionDigits: 2,
		        maximumFractionDigits: 2
		    })} π`;

  } catch (err) {
    console.error("Lỗi khi lấy số dư:", err);
  }
}

loadPiBalance();

async function reloadStatsTable() {
  await loadStats();                 // cập nhật globalStats
  await loadPiBalanceAd(ADMIN_WALLET); // cập nhật #balance
  updateDiff();                      // tính ngay, không timeout
}

document.addEventListener("DOMContentLoaded", () => {
  reloadStatsTable();
});

window.addEventListener("pageshow", () => {
  reloadStatsTable();
});