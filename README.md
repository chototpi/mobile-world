# Pay Of Pi — Next.js migration (compatibility baseline)

Dự án Next.js App Router + TypeScript được tạo từ gói HTML nguồn. Có 88 trang HTML, 52 JavaScript, 4 CSS và 8 JSON ngôn ngữ trong gói đầu vào.

## Chạy local

- Node.js 20.9+ (khuyến nghị Node.js 22 LTS)
- `npm install`
- `npm run dev`
- Mở `http://localhost:3000`

## Cấu trúc

- `src/app`: Next.js App Router, route cho toàn bộ trang HTML cũ.
- `src/components/legacy-page.tsx`: lớp tương thích hiển thị markup HTML gốc và nạp script/CSS theo thứ tự.
- `public/legacy-html`: bản lưu HTML gốc để đối chiếu và chạy tương thích.
- `public/secure`, `public/QR`, `public/lang`, `public/styles`: JavaScript, thư viện QR, ngôn ngữ và CSS gốc.
- `public/image`: nơi đặt hình ảnh. ZIP nguồn không kèm ảnh; xem `public/image/README.md`.

## Lưu ý kỹ thuật quan trọng

Đây là **bước chuyển đổi tương thích toàn bộ trang và bảo toàn nghiệp vụ hiện hữu**, chưa phải bản refactor hoàn tất từng module sang React component/Server Actions. Các file JS cũ được nạp phía trình duyệt để tránh làm thay đổi luồng Pi SDK, QR Pay, nạp/rút Pi và API backend. Không đưa secret/API key vào frontend.

Trước khi production cần kiểm thử trên Pi Browser và đối chiếu API/backend cho từng luồng: Pi Sign-In, thanh toán, approve/complete, QR Pay, Buy Pi, Deposit, Withdraw, KYC, Admin. Các URL backend hard-code trong JS nguồn cần được rà soát theo môi trường deploy.

### Hình ảnh

Bổ sung các file ảnh vào `public/image/`. Tên file được liệt kê trong `public/image/README.md`. Các hình ảnh bị lược khỏi ZIP không thể tự khôi phục từ HTML.

### Route

Các trang cũ vẫn có URL tương ứng, ví dụ `/account.html`, `/qrpay.html`, `/admin-qrpay.html`, `/pifind/pifind.html`. Trang chủ là `/`.
