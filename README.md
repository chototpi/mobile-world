# Pay Of Pi — Next.js

Dự án Next.js App Router + TypeScript. Toàn bộ 83 trang HTML cũ đã được chuyển thành route Next.js; thư mục `public/legacy-html` và lớp tương thích `LegacyPage` đã được xoá.

## Chạy local

- Node.js 20.9+ (khuyến nghị Node.js 22 LTS)
- `npm install`
- `npm run dev` rồi mở `http://localhost:3000`
- `npm run build` trước khi deploy

## Cấu trúc

- `src/app/<route>/page.tsx`: một route cho mỗi trang (server component, khai báo `metadata.title`).
- `src/components/pages/<tên>-page.tsx`: nội dung trang dưới dạng JSX.
- `src/components/legacy-shell.tsx`: lớp chạy cho các trang chuyển từ HTML — gắn CSS riêng của trang, nạp `public/secure/*.js` theo đúng thứ tự cũ, render `FooterNav`.
- `src/components/site-header.tsx`, `footer-nav.tsx`: header/footer dùng chung.
- `public/secure/*.js`: logic nghiệp vụ cũ (Pi SDK, QR Pay, nạp/rút, admin...). `public/secure/pages/*.js` là các khối `<script>` inline được tách ra từ HTML cũ.
- `public/lang`, `public/QR`, `public/styles`: ngôn ngữ, thư viện QR, CSS.
- `public/signin/callback.html`: **giữ nguyên dạng file tĩnh** vì là redirect URI đã đăng ký của Pi Sign-In.
- `public/image/`: hình ảnh do bạn cung cấp (ZIP nguồn không kèm ảnh).

## Route

URL không còn đuôi `.html` (`/account`, `/qrpay`, `/admin-qrpay`, `/pifind/pifind`). Các URL cũ `*.html`, deep link `pi://payofpi.click/updateinfo.html` và các lệnh `window.location.href = 'x.html'` trong `public/secure/*.js` vẫn hoạt động nhờ `redirects` trong `next.config.ts`.

## Lưu ý kỹ thuật

- Trang chủ, Tài sản, Trò chuyện, Của tôi, Pi Find là component React thuần. 79 trang còn lại đã chuyển phần giao diện sang JSX; logic vẫn là JS cũ trong `public/secure` và được nạp qua `LegacyShell`. Thay dần từng luồng bằng code React/Server Actions và bỏ script tương ứng khỏi mảng `SCRIPTS` của trang.
- Script cũ khai báo `const/let` toàn cục nên không thể chạy hai lần trong cùng một tài liệu: khi chuyển từ trang script cũ này sang trang script cũ khác, `LegacyShell` tải lại trang (hành vi giống site HTML cũ). Trang React thuần không bị ảnh hưởng.
- Không đưa secret/API key vào frontend. Các URL backend hard-code trong JS cần rà soát theo môi trường deploy.
- Trước khi production cần kiểm thử trên Pi Browser: Pi Sign-In, thanh toán approve/complete, QR Pay, Buy Pi, Deposit, Withdraw, KYC, Admin.
