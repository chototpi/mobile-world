async function loadPiBalance() {
  const address = "GDY47MNOPZFW5GN2HR74X4DN6QSWHFYWD7B6IVMFDM5IDCZLB3ZUXHRX";
  try {
    const accRes = await fetch(`https://api.mainnet.minepi.com/accounts/${address}`);
    const accData = await accRes.json();
    const available = parseFloat(accData.balances.find(b => b.asset_type === "native").balance);

    const total = available;

    document.getElementById("walletBalance").innerText =
      `${total.toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} π`;
  } catch (err) {
    console.error("Lỗi khi lấy số dư ví:", err);
    document.getElementById("walletBalance").innerText = "0.0000 π";
  }
}

loadPiBalance();
