    // cấu hình
    const BASE_ACCOUNT = "GAUI2USYXS2N4DIRDPJA7JZRSE52GOD6FBOO7ODMHZ3UARXL5QZO7AAO";
    const BACKEND_SAVE_MUXED = "https://api.onlypi.me/server/payofpi/api/save-muxed-wallet";

    // utility: convert uid string -> uint64-like string (deterministic)
    function uidToUint64(uid) {
      // nếu chuỗi là số nguyên, trả chính nó (but ensure not too big)
      if (/^\d+$/.test(uid)) {
        try {
          const n = BigInt(uid);
          // clamp to 0..2^63-1 for safety
          const max = (BigInt(1) << BigInt(63)) - BigInt(1);
          const v = n & max;
          return v.toString();
        } catch(e) { /* fallthrough */ }
      }
      // else hash deterministic into 64-bit range
      let hash = BigInt(1469598103934665603n); // FNV offset basis
      const prime = BigInt(1099511628211n);
      for (let i = 0; i < uid.length; i++) {
        hash = hash ^ BigInt(uid.charCodeAt(i));
        hash = (hash * prime) & ((BigInt(1) << BigInt(64)) - BigInt(1));
      }
      // map to signed 63-bit positive
      const max63 = (BigInt(1) << BigInt(63)) - BigInt(1);
      return (hash & max63).toString();
    }

    function debugLog(...args) {
      console.log(...args);
    }

    async function createMuxedFrontend(base, idStr) {
      // Try methods in order; returns {ok:true, muxed, info} or throws
      debugLog("Trying frontend methods. StellarSdk:", typeof window.StellarSdk !== 'undefined' ? 'present' : 'missing');
      if (typeof window.StellarSdk === 'undefined') {
        throw new Error("StellarSdk not loaded in browser");
      }
      const S = window.StellarSdk;

      // 1) if MuxedAccount.fromAddress exists
      try {
        if (S.MuxedAccount && typeof S.MuxedAccount.fromAddress === 'function') {
          debugLog("Using MuxedAccount.fromAddress");
          const muxedObj = S.MuxedAccount.fromAddress(base, idStr);
          return { ok: true, muxed: muxedObj.accountId(), method: 'fromAddress' };
        }
      } catch (e) {
        debugLog("fromAddress failed:", e && e.message);
        // continue to next attempt
      }

      // 2) if constructor exists and expects Account object, some versions support new S.MuxedAccount(baseAccount, id)
      try {
        if (S.MuxedAccount && typeof S.MuxedAccount === 'function') {
          debugLog("Trying new S.MuxedAccount(base,id)");
          // Some builds accept string baseAccount (older), try both
          try {
            const instance = new S.MuxedAccount(base, idStr);
            if (instance && typeof instance.accountId === 'function') {
              return { ok: true, muxed: instance.accountId(), method: 'constructor-string' };
            }
          } catch(e) {
            debugLog("constructor with string failed:", e && e.message);
          }
          // if expecting Account object, try creating lightweight Account wrapper (some SDKs expect S.Account)
          try {
            if (typeof S.Account === 'function') {
              const accObj = new S.Account(base, "-1");
              const instance2 = new S.MuxedAccount(accObj, idStr);
              if (instance2 && typeof instance2.accountId === 'function') {
                return { ok: true, muxed: instance2.accountId(), method: 'constructor-AccountObj' };
              }
            }
          } catch(e) {
            debugLog("constructor with Account object failed:", e && e.message);
          }
        }
      } catch(e) {
        debugLog("MuxedAccount constructor check error:", e && e.message);
      }

      // 3) try StrKey.encodeMuxedEd25519 (older SDKs)
      try {
        if (S.StrKey && typeof S.StrKey.encodeMuxedEd25519 === 'function' && typeof S.StrKey.decodeEd25519PublicKey === 'function') {
          debugLog("Using StrKey.encodeMuxedEd25519");
          const pubBytes = S.StrKey.decodeEd25519PublicKey(base); // Uint8Array
          // id as BigInt
          const idBig = BigInt(idStr);
          // Note: encodeMuxedEd25519 might accept (pub, id) where id is BigInt or number
          const muxed = S.StrKey.encodeMuxedEd25519(pubBytes, idBig);
          return { ok: true, muxed, method: 'StrKey.encodeMuxedEd25519' };
        }
      } catch (e) {
        debugLog("StrKey.encodeMuxedEd25519 failed:", e && e.message);
      }

      // nothing worked
      throw new Error("No frontend method to create muxed address in this Stellar SDK build");
    }

    async function fallbackCreateViaBackend(base, idStr) {
      // call backend endpoint to create muxed; backend must support server-side MuxedAccount creation
      try {
        debugLog("Falling back to backend create:", BACKEND_CREATE_MUXED);
        const resp = await fetch(BACKEND_CREATE_MUXED, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ baseAccount: base, id: idStr })
        });
        const j = await resp.json();
        debugLog("Backend response:", j);
        if (!resp.ok || !j.success) {
          const errMsg = j && (j.error || JSON.stringify(j));
          throw new Error("Backend create failed: " + errMsg);
        }
        return { ok: true, muxed: j.muxedAccount || j.muxed || j.muxedAccountId || j.muxed_address };
      } catch (e) {
        throw new Error("Backend create error: " + (e.message || e));
      }
    }

    async function saveMuxedToDatabase(uid, muxed) {
  try {
    // Lấy username từ localStorage (ưu tiên linked-username, fallback sang username)
    const username =
      localStorage.getItem("linked-username") ||
      localStorage.getItem("username") ||
      null;

    const resp = await fetch(BACKEND_SAVE_MUXED, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid: uid, username: username, muxed: muxed })
    });

    const j = await resp.json();
    if (!j.success) {
      console.warn("⚠️ Lưu DB thất bại:", j.error || j);
      document.getElementById("error").textContent =
        "Lưu thất bại: " + (j.error || JSON.stringify(j));
    } else {
      console.log("✅ Lưu DB thành công:", j);
    }
  } catch (e) {
    console.error("❌ Lỗi gọi API:", e);
    document.getElementById("error").textContent = "Lưu thất bại: " + e.message;
  }
}

    async function main() {
      const params = new URLSearchParams(window.location.search);
      const uidRaw = params.get("uid") || localStorage.getItem("uid");
      document.getElementById("username").textContent = uidRaw;
      document.getElementById("error").textContent = "";
      document.getElementById("info").textContent = "Đang tạo địa chỉ Muxed... (thử tại client trước, nếu fail sẽ gọi server)";

      const idStr = uidToUint64(String(uidRaw));
      debugLog("uidRaw:", uidRaw, "-> idStr:", idStr);
      
      if (!uidRaw) {
    // Không có UID -> ẩn wallet-box và dừng
      document.getElementById("wallet-box").style.display = "none";
      document.getElementById("info").textContent = "Bạn cần đăng nhập để tạo địa chỉ nạp Pi.";
      return;
      }

    // Có UID -> hiện wallet-box
      document.getElementById("wallet-box").style.display = "block";

      let result;
      try {
        result = await createMuxedFrontend(BASE_ACCOUNT, idStr);
        debugLog("Frontend create result:", result);
      } catch (frontendErr) {
        debugLog("Frontend creation failed:", frontendErr && frontendErr.message);
        // fallback to backend
        try {
          result = await fallbackCreateViaBackend(BASE_ACCOUNT, idStr);
          debugLog("Backend fallback result:", result);
          if (result && result.muxed) {
            result = { ok: true, muxed: result.muxed, method: 'backend' };
          } else if (typeof result === 'object' && result.ok && result.muxed) {
            // keep
          } else if (typeof result === 'string') {
            result = { ok: true, muxed: result, method: 'backend' };
          } else {
            throw new Error("Backend returned unexpected data");
          }
        } catch (bkErr) {
          debugLog("Backend fallback failed:", bkErr && bkErr.message);
          document.getElementById("error").textContent = "Không tạo được Muxed: " + bkErr.message;
          document.getElementById("muxed-address").textContent = BASE_ACCOUNT + " (fallback G... để nạp)";
          document.getElementById("info").textContent = "Bạn có thể nạp vào ví G... gốc kèm memo (nếu cần).";
          return;
        }
      }

      // show result
      const muxedAddr = result.muxed || result;
      document.getElementById("muxed-address").textContent = muxedAddr;

      // i18n cảnh báo nạp Pi
      const el = document.getElementById("info");
      if (el) {
        el.setAttribute("data-i18n", "deposit_pi_warning");
        el.textContent =
            window.i18n?.deposit_pi_warning ||
            "Quan trọng: Chỉ gửi Pi (Pi Network) vào địa chỉ trên.";
      }

      // QR
      try {
        QRCode.toCanvas(document.getElementById("qrcode"), muxedAddr, { width: 220 });
      } catch(e) { debugLog("QR fail:", e && e.message); }

      // enable copy
      document.getElementById('btn-copy').onclick = () => {
        navigator.clipboard?.writeText(muxedAddr).then(()=> alert("Đã copy địa chỉ ví"));
      };
        
      // auto save
      await saveMuxedToDatabase(uidRaw, muxedAddr);
    }

    // start
    main().catch(e => {
      debugLog("Main top-level error:", e && e.message);
      document.getElementById("error").textContent = "Lỗi nội bộ: " + (e.message || e);
      document.getElementById("muxed-address").textContent = BASE_ACCOUNT;
    });