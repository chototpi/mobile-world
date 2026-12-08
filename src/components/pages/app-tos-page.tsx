'use client';

import LegacyShell, { legacyCall, reloadOnLocaleChange } from '@/components/legacy-shell';
import SiteHeader from '@/components/site-header';

const STYLES = String.raw`body {
      font-family: Arial, sans-serif;
      margin: 0px;
      background-color: #f5f5f5;
      color: #333;
    }
    h1 {
      text-align: center;
      color: #6898b3;
      margin: 10px;
    }
    h2 {
      text-align: center;
      color: #6898b3;
      margin: 10px;
    }
    .button-container {
      text-align: center;
      margin-bottom: 20px;
    }
    button {
      margin: 10px;
      padding: 10px 10px;
      font-size: 14px;
      background-color: #87bad6;
      color: white;
      border: none;
      cursor: pointer;
      border-radius: 5px;
    }
    button:hover {
      background-color: #6898b3;
    }
    .content {
      display: none;
      margin: 10px;
      padding: 20px;
      background-color: white;
      border-radius: 5px;
      box-shadow: 0 0 5px rgba(0,0,0,0.1);
    }`;

const SCRIPTS = [
  "/secure/pages/app-tos-1.js",
  "/secure/lang.js",
];

export default function AppTosPage() {
  return (
    <LegacyShell styles={STYLES} scripts={SCRIPTS} footer>
      <SiteHeader onLanguageChange={reloadOnLocaleChange} onCountryChange={reloadOnLocaleChange} />
      <p data-i18n="policy_terms_btn_and" style={{ fontSize: "35px", fontWeight: "bold", textAlign: "center", margin: "0px", color: "#6898b3" }}>{"Điều khoản dịch vụ &"}</p>
      <p data-i18n="policy_privacy_btn" style={{ fontSize: "35px", fontWeight: "bold", textAlign: "center", margin: "0px", color: "#6898b3" }}>Chính sách bảo mật</p>
      <div className="button-container">
        <button onClick={(event) => legacyCall("showContent", 'terms')} data-i18n="policy_terms_btn">Điều khoản dịch vụ</button>
        {' '}
        <button onClick={(event) => legacyCall("showContent", 'privacy')} data-i18n="policy_privacy_btn">Chính sách bảo mật</button>
      </div>
      <div id="privacy" className="content">
        <h2 data-i18n="privacy_title">Chính Sách Bảo Mật</h2>
        <section>
          <h3 data-i18n="privacy_section1_title">1. Thông tin chúng tôi thu thập</h3>
          <p data-i18n="privacy_section1_p">
            Chúng tôi thu thập thông tin khi bạn đăng ký tài khoản, sử dụng các dịch vụ, mua hàng và tương tác với người dùng khác. Thông tin này có thể bao gồm ID người dùng Mạng Pi, tên người dùng, tên đầy đủ, số điện thoại địa chỉ email, địa chỉ và lịch sử giao dịch và nội dung liên lạc của bạn.
          </p>
        </section>
        <section>
          <h3 data-i18n="privacy_section2_title">2. Cách chúng tôi sử dụng thông tin</h3>
          <p data-i18n="privacy_section2_p">
            Chúng tôi sử dụng thông tin của bạn để cung cấp và cải thiện dịch vụ, xử lý giao dịch, liên lạc với bạn, ngăn chặn gian lận và tuân thủ các nghĩa vụ pháp lý.
          </p>
        </section>
        <section>
          <h3 data-i18n="privacy_section3_title">3. Chia sẻ thông tin</h3>
          <p data-i18n="privacy_section3_p">
            Chúng tôi có thể chia sẻ thông tin của bạn với những người dùng khác khi cần thiết để tạo điều kiện thuận lợi cho các giao dịch, với các nhà cung cấp dịch vụ thực hiện dịch vụ thay mặt chúng tôi và theo yêu cầu của pháp luật.
          </p>
        </section>
        <section>
          <h3 data-i18n="privacy_section4_title">4. Bảo mật thông tin</h3>
          <p data-i18n="privacy_section4_p">
            Chúng tôi sử dụng các biện pháp kỹ thuật và tổ chức hợp lý để bảo vệ thông tin người dùng khỏi truy cập trái phép, mất mát hoặc thay đổi. Tuy nhiên, không có phương thức truyền tải nào qua Internet hoặc lưu trữ điện tử là an toàn 100%.
          </p>
        </section>
        <section>
          <h3 data-i18n="privacy_section5_title">5. Lựa chọn của bạn</h3>
          <p data-i18n="privacy_section5_p">
            Bạn có thể truy cập, cập nhật hoặc xóa thông tin tài khoản của mình bất cứ lúc nào. Bạn cũng có thể chọn không nhận thông tin tiếp thị từ chúng tôi.
          </p>
        </section>
        <section>
          <h3 data-i18n="privacy_section6_title">6. Cookie và theo dõi</h3>
          <p data-i18n="privacy_section6_p">
            Ứng dụng không sử dụng cookie của bên thứ ba để theo dõi hành vi người dùng ngoài phạm vi hoạt động nội bộ.
          </p>
        </section>
        <section>
          <h3 data-i18n="privacy_section7_title">7. Thay đổi chính sách</h3>
          <p data-i18n="privacy_section7_p">
            Chúng tôi có thể cập nhật Chính sách Quyền riêng tư này theo thời gian. Chúng tôi sẽ thông báo cho bạn về bất kỳ thay đổi nào bằng cách đăng Chính sách Quyền riêng tư mới trên trang này.
          </p>
        </section>
        <section>
          <h3 data-i18n="privacy_section8_title">8. Liên hệ</h3>
          <p data-i18n="privacy_section8_p">Nếu bạn có bất kỳ câu hỏi nào liên quan đến Chính sách bảo mật, vui lòng liên hệ:</p>
          <ul>
            <li data-i18n="privacy_section8_li1">Email: payofpi@gmail.com</li>
            <li data-i18n="privacy_section8_li2">Kênh X: https://x.com/payofpi</li>
            <li data-i18n="privacy_section8_li3">Website: https://payofpi.click</li>
          </ul>
        </section>
        <hr />
        <p data-i18n="privacy_last_update">Cập nhật lần cuối: [19/05/2025]</p>
        <p data-i18n="privacy_footer">
          Ứng dụng Pay of Pi (trên đây gọi là “chúng tôi”) cam kết bảo vệ thông tin cá nhân và quyền riêng tư của người dùng khi sử dụng dịch vụ của chúng tôi. Chính sách này mô tả cách chúng tôi thu thập, sử dụng và bảo vệ thông tin của bạn.
        </p>
        <br />
        <br />
        <br />
        <br />
      </div>
      <div id="terms" className="content">
        <h2 data-i18n="terms_title">Điều Khoản Dịch Vụ</h2>
        <section>
          <h3 data-i18n="terms_section1_title">1. Chấp nhận Điều khoản</h3>
          <p data-i18n="terms_section1_p">
            Bằng việc truy cập hoặc sử dụng payofpi.click ("Nền tảng"), bạn đồng ý tuân thủ và chịu ràng buộc bởi các Điều khoản Dịch vụ này. Nếu bạn không đồng ý với các điều khoản này, vui lòng không sử dụng Nền tảng.
          </p>
        </section>
        <section>
          <h3 data-i18n="terms_section2_title">2. Mô tả Nền tảng</h3>
          <p data-i18n="terms_section2_p">
            Pay of Pi là nền tảng thanh toán cho các dịch vụ hàng ngày như nạp tiền điện thoại di động, thanh toán hóa đơn tiền điện, nước và nhiều dịch vụ khác... Hiện tại, Pay of Pi trong giai đoạn thử nghiệm và chưa vận hành chính thức, mọi giao dịch thanh toán trên Pay of Pi chỉ mang tính chất kiểm tra hệ thống và tính bảo mật cũng như khả năng vận hành khi hoạt động chính thức khi ứng dụng hoàn thành các thủ tục pháp lý phù hợp để đảm bảo việc tuân thủ các quy định của các Quốc gia nơi Pay of Pi được cấp phép.
          </p>
        </section>
        <section>
          <h3 data-i18n="terms_section3_title">3. Tài khoản Người dùng</h3>
          <p data-i18n="terms_section3_p">
            Để truy cập một số tính năng nhất định của Nền tảng, bạn phải tạo tài khoản bằng thông tin đăng nhập Pi Network của mình. Bạn có trách nhiệm bảo mật thông tin tài khoản và mọi hoạt động diễn ra trong tài khoản của bạn.
          </p>
        </section>
        <section>
          <h3 data-i18n="terms_section4_title">4. Bảo mật thông tin</h3>
          <p data-i18n="terms_section4_p">
            Chúng tôi sử dụng các biện pháp kỹ thuật và tổ chức hợp lý để bảo vệ thông tin người dùng khỏi truy cập trái phép, mất mát hoặc thay đổi."
          </p>
        </section>
        <section>
          <h3 data-i18n="terms_section5_title">5. Quy tắc sử dụng</h3>
          <p data-i18n="terms_section5_p">
            Cần cung cấp đầy đủ thông tin và hình ảnh. Tông tin phải đây đủ và chính xác để đảm bảo việc thanh toán diễn ra suôn sẻ. Nếu thông tin bị sai, nếu bạn cố tình làm sai mọi thiệt hại liên quan đến các khoản thanh toán bạn phải tự chịu hoàn toàn trách nhiệm.
          </p>
        </section>
        <section>
          <h3 data-i18n="terms_section6_title">6. Các Hoạt động Bị Cấm</h3>
          <p data-i18n="terms_section6_p">
            Người dùng không được sử dụng Nền tảng cho bất kỳ mục đích bất hợp pháp hoặc trái phép nào, bao gồm nhưng không giới hạn ở gian lận, trình bày sai sự thật hoặc vi phạm quyền sở hữu trí tuệ.
          </p>
        </section>
        <section>
          <h3 data-i18n="terms_section7_title">7. Chấm dứt</h3>
          <p data-i18n="terms_section7_p">
            Chúng tôi có toàn quyền chấm dứt hoặc tạm ngừng tài khoản và quyền truy cập của bạn vào Nền tảng theo quyết định riêng của chúng tôi, mà không cần thông báo trước, đối với hành vi mà chúng tôi tin rằng vi phạm Điều khoản Dịch vụ này hoặc gây hại cho nền tảng và cộng đồng, chúng tôi hoặc bên thứ ba, hoặc vì bất kỳ lý do nào khác.
          </p>
        </section>
        <section>
          <h3 data-i18n="terms_section8_title">7. Thay đổi điều khoản</h3>
          <p data-i18n="terms_section8_p">
            Chúng tôi có quyền sửa đổi Điều khoản Dịch vụ này bất cứ lúc nào. Việc bạn tiếp tục sử dụng Nền tảng sau bất kỳ thay đổi nào như vậy đồng nghĩa với việc bạn chấp nhận Điều khoản Dịch vụ mới.
          </p>
        </section>
        <p>
          <strong data-i18n="terms_thankyou">Cảm ơn bạn đã đồng hành cùng Pay of Pi!</strong>
        </p>
        <br />
        <br />
        <br />
        <br />
      </div>
    </LegacyShell>
  );
}
