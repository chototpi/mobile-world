// DANH SÁCH MÃ BIN NGÂN HÀNG PHỔ BIẾN (Tra cứu từ BIN -> Tên)
const BIN_BANK_MAP = {
    "970436": "Vietcombank", "970415": "VietinBank", "970418": "BIDV",
    "970405": "Agribank", "970448": "OCB", "970422": "MBBank",
    "970407": "Techcombank", "970416": "ACB", "970432": "VPBank",
    "970423": "TPBank", "970403": "Sacombank", "970437": "HDBank",
    "970454": "BvBank", "970429": "SCB", "970441": "VIB",
    "970443": "SHB", "970400": "SaigonBank", "970428": "NamABank",
    "970412": "PVComBank", "970414": "OceanBank", "970439": "PublicBank",
    "970431": "Eximbank", "970406": "DongA Bank", 
    "970425": "ABBANK", "970409": "Bac A Bank", "970419": "NCB",
    "970449": "LPBank"
};

let video = document.createElement("video");
let canvasElement = document.getElementById("canvas");
let canvas = canvasElement.getContext("2d");
let stream = null;
let scanning = false;

// Hàm hỗ trợ đọc cấu trúc Tag-Length-Value (TLV)
const readTLV = (data) => {
    let res = {};
    let i = 0;
    while (i < data.length) {
        let id = data.substr(i, 2);
        let lenStr = data.substr(i + 2, 2);
        let len = parseInt(lenStr);
        let val = data.substr(i + 4, len);
        res[id] = val;
        i += 4 + len;
        
        if (isNaN(len) || i > data.length) {
            console.warn("Dữ liệu TLV lỗi tại ID:", id);
            break;
        }
    }
    return res;
};


// Các hàm Scanner (giữ nguyên)
// ------------------------------------
async function openScanner() {
  try {
    // 1️⃣ Kiểm tra trạng thái dịch vụ QRPay
    const res = await fetch("https://api.onlypi.me/server/payofpi/api/service-status/qrpay");
    const data = await res.json();

    if (!data.success || !data.enabled) {
      alert(window.i18n?.service_disabled || "Hệ thống đang bận, vui lòng thử lại sau");
      return;
    }

    // 2️⃣ Mở popup
    document.getElementById("qrPopup").style.display = "flex";

    // Reset input file
    document.getElementById("qr-file-input").value = null;

    // 3️⃣ Mở camera sau
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" }
    })
    .then(s => {
      stream = s;
      video.srcObject = s;
      video.setAttribute("playsinline", true);
      video.play();
      scanning = true;
      requestAnimationFrame(tick);
    })
    .catch(err => {
      alert("Lỗi Camera (Chỉ chạy trên HTTPS hoặc Localhost)");
      console.error(err);
    });

  } catch (err) {
    console.error("❌ Check service error:", err);
    alert("Không kiểm tra được trạng thái dịch vụ");
  }
}

function closeScanner() {
    scanning = false;
    document.getElementById("qrPopup").style.display = "none";
    if (stream) stream.getTracks().forEach(t => t.stop());
}

function tick() {
    if (!scanning) return;
    
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvasElement.height = video.videoHeight;
        canvasElement.width = video.videoWidth;
        canvas.drawImage(video, 0, 0, canvasElement.width, canvasElement.height);
        
        let imageData = canvas.getImageData(0, 0, canvasElement.width, canvasElement.height);
        let code = jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: "dontInvert" });

        if (code) {
            scanning = false;
            closeScanner();
            handleQRResult(code.data);
        }
    }
    if(scanning) requestAnimationFrame(tick);
}
// ------------------------------------

/**
 * Hàm mới: Xử lý quét QR Code từ ảnh được tải lên (Gallery/Library)
 */
function scanImage(event) {
    const file = event.target.files[0];
    if (!file) return;

    closeScanner(); // Đảm bảo camera được tắt
    // Mở popup để người dùng thấy quá trình load/quét (mặc dù nhanh)
    document.getElementById("qrPopup").style.display = "flex"; 

    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            // Thiết lập kích thước canvas bằng kích thước ảnh
            canvasElement.width = img.width;
            canvasElement.height = img.height;
            canvas.drawImage(img, 0, 0, img.width, img.height);

            // Quét mã QR từ dữ liệu ảnh trên canvas
            let imageData = canvas.getImageData(0, 0, canvasElement.width, canvasElement.height);
            let code = jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: "dontInvert" });

            // Đóng popup sau khi quét xong
            document.getElementById("qrPopup").style.display = "none";

            if (code) {
                handleQRResult(code.data);
            } else {
                alert("Không tìm thấy QR Code hợp lệ trong ảnh.");
            }
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}


// === XỬ LÝ DATA QR (GIỮ NGUYÊN) ===
function handleQRResult(text) {
    // Reset input
    document.getElementById("bank").value = "";
    document.getElementById("accountNumber").value = "";
    document.getElementById("fullname").value = "";
    document.getElementById("raw").value = text;

    // 1. Xử lý VietQR & EMVCo (Bao gồm QR Ngân hàng/VNPAY)
    if (text.includes("000201")) {
        let vietQRData = parseVietQR(text);
        
        // KIỂM TRA BẮT BUỘC: Phải có Số tài khoản/ID (accountNo) VÀ Tên Ngân hàng/BIN (bankName/bin)
        if (vietQRData && vietQRData.accountNo && (vietQRData.bankName || vietQRData.bin)) {
            document.getElementById("bank").value = vietQRData.bankName || vietQRData.bin;
            document.getElementById("accountNumber").value = vietQRData.accountNo;
            document.getElementById("fullname").value = vietQRData.accountName || "";
            return;
        } else {
            // Nếu là EMVCo nhưng thiếu thông tin bắt buộc (chỉ có Tên, không có Số TK,...)
            alert("Mã QR này không được hỗ trợ.");
            return;
        }
    }

    // 2. Xử lý MoMo
    if (text.includes("momo.vn")) {
        document.getElementById("bank").value = "Ví MoMo";
        let phoneFound = false;
        try {
            let url = new URL(text);
            let phone = url.searchParams.get('phone');
            let name = url.searchParams.get('fullname');
            
            if (phone) {
                document.getElementById("accountNumber").value = phone;
                phoneFound = true;
            }
            if (name) {
                document.getElementById("fullname").value = decodeURIComponent(name.replace(/\+/g, ' '));
            }
        } catch(e) {
            console.error("Lỗi phân tích MoMo URL", e);
        }
        
        // KIỂM TRA BẮT BUỘC: Phải tìm thấy SĐT (số tài khoản/ID) của MoMo
        if (phoneFound) {
            return;
        } else {
             alert("Mã QR này không được hỗ trợ .");
             return;
        }
    }
    
    // 3. Loại trừ QR Text/URL Chung
    if (text.length > 0) {
        alert("Mã QR này không được hỗ trợ.");
        return;
    }

    // Trường hợp cuối (Không đọc được data hoặc data rỗng)
    alert("Không thể quét hoặc dữ liệu không hợp lệ.");
}

// === HÀM PHÂN TÍCH EMVCo (VietQR, Ngân hàng, VNPAY) (GIỮ NGUYÊN) ===
function parseVietQR(str) {
    let result = {
        bin: "",
        bankName: "",
        accountNo: "",
        accountName: "" 
    };

    try {
        let root = readTLV(str);
        result.accountName = root["59"] || ""; // Lấy tên thụ hưởng từ Tag 59

        // 1️⃣ ƯU TIÊN: QR CHUẨN VIETQR (Tag 38)
        if (root["38"]) {
            let tag38 = readTLV(root["38"]);
            if (tag38["00"] === "A000000727") { // GUID của VietQR
                let tag01 = readTLV(tag38["01"]);
                
                result.bin = tag01["00"];
                result.accountNo = tag01["01"]; 
                result.bankName = BIN_BANK_MAP[result.bin] || "Ngân hàng lạ (" + result.bin + ")";
                
                return result; 
            }
        }

        // 2️⃣ QUÉT CÁC TAG KHÁC (Tag 26 → 51)
        for (let i = 26; i <= 51; i++) {
            let tag = i.toString().padStart(2, "0");
            if (!root[tag]) continue;

            let sub = readTLV(root[tag]);
            let currentBIN = "";
            let currentAccountNo = "";

            // 2.1 Nhận diện VNPAY QR
            if (sub["00"] === "A000000775") {
                result.bankName = "VNPAY";
                result.accountNo = sub["01"] || sub["02"] || ""; 
                if (result.accountNo) return result;
                continue; 
            }

            // 2.2 Nhận diện QR Ngân hàng KHÔNG CHUẨN
            if (sub["00"]) {   // GUID
                let possibleBIN = sub["00"].slice(-6); 
                if (BIN_BANK_MAP[possibleBIN]) {
                    currentBIN = possibleBIN;
                }
            }

            currentAccountNo = sub["01"] || sub["02"] || ""; 

            if (currentAccountNo && currentBIN) {
                result.bin = currentBIN;
                result.bankName = BIN_BANK_MAP[currentBIN];
                result.accountNo = currentAccountNo;
                return result;
            }
        }
        
        return result; 

    } catch (err) {
        console.error("❌ Lỗi phân tích QR:", err);
    }

    return null;
}
