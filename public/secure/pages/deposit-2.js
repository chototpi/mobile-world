  const input = document.getElementById('amount');
  let rawValue = '';

  // Lấy gốc getter/setter chuẩn của trình duyệt
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

  // Ghi đè thuộc tính .value riêng cho input này
  Object.defineProperty(input, 'value', {
    get() {
      // Khi script khác đọc giá trị -> trả về số thô (VD: 1000000)
      return rawValue;
    },
    set(newValue) {
      rawValue = String(newValue || '').replace(/\D/g, '');
      const formatted = rawValue ? new Intl.NumberFormat('vi-VN').format(rawValue) : '';
      descriptor.set.call(this, formatted);
    },
    configurable: true
  });

  // Lắng nghe sự kiện gõ phím để cập nhật giao diện mà không gây kẹt chữ
  input.addEventListener('input', function() {
    // Đọc trực tiếp giá trị thô từ DOM
    const currentText = descriptor.get.call(this);
    const digits = currentText.replace(/\D/g, '');
    
    rawValue = digits;
    const formatted = rawValue ? new Intl.NumberFormat('vi-VN').format(rawValue) : '';
    
    // Chỉ cập nhật lại hiển thị nếu có thay đổi định dạng
    if (currentText !== formatted) {
      descriptor.set.call(this, formatted);
      try {
        // Đưa con trỏ về cuối để người dùng nhập tiếp thoải mái
        this.setSelectionRange(formatted.length, formatted.length);
      } catch (e) {}
    }
  });
