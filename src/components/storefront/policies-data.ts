export interface PolicyContent {
  titleVi: string;
  titleEn: string;
  sectionsVi: Array<{ heading: string; body: string }>;
  sectionsEn: Array<{ heading: string; body: string }>;
}

export const POLICY_SLUGS = [
  "bao-hanh",
  "doi-tra",
  "van-chuyen",
  "thanh-toan",
  "bao-mat",
  "dieu-khoan",
] as const;

export const POLICY_NAV = [
  { slug: "bao-hanh", vi: "Bảo hành", en: "Warranty" },
  { slug: "doi-tra", vi: "Đổi trả", en: "Returns" },
  { slug: "van-chuyen", vi: "Vận chuyển", en: "Shipping" },
  { slug: "thanh-toan", vi: "Thanh toán", en: "Payment" },
  { slug: "bao-mat", vi: "Bảo mật", en: "Privacy" },
  { slug: "dieu-khoan", vi: "Điều khoản", en: "Terms" },
] as const;

export const POLICIES: Record<string, PolicyContent> = {
  "bao-hanh": {
    titleVi: "Chính sách bảo hành chính hãng",
    titleEn: "Official Warranty Policy",
    sectionsVi: [
      {
        heading: "1. Thời hạn bảo hành",
        body: "Tất cả sản phẩm Gaming Gear và phụ kiện công nghệ tại HTechGear được bảo hành chính hãng từ 12 đến 24 tháng tùy theo quy định của từng thương hiệu (Logitech, Razer, Keychron, ASUS ROG, SteelSeries, HyperX, v.v.).",
      },
      {
        heading: "2. Chính sách đổi mới 1-1",
        body: "Hỗ trợ đổi mới 1-1 trong vòng 30 ngày đầu tiên nếu sản phẩm phát sinh lỗi kỹ thuật từ nhà sản xuất (double-click, lỗi switch, lỗi kết nối 2.4GHz, điểm chết màn hình theo chuẩn hãng).",
      },
      {
        heading: "3. Quy trình tiếp nhận bảo hành",
        body: "Khách hàng gửi yêu cầu qua trang Liên hệ kèm mã đơn hàng (HTG-...) và mô tả lỗi. Đội ngũ kỹ thuật sẽ xác nhận và hướng dẫn gửi sản phẩm về trung tâm bảo hành nhanh chóng.",
      },
    ],
    sectionsEn: [
      {
        heading: "1. Warranty Coverage",
        body: "All gaming gear and tech accessories sold at HTechGear include an official 12 to 24-month manufacturer warranty depending on the brand.",
      },
      {
        heading: "2. 30-Day 1-to-1 Replacement",
        body: "Eligible hardware defects (double-click, faulty switches, wireless receiver failure, dead pixels within brand policy) qualify for a direct 1-to-1 replacement within 30 days of delivery.",
      },
      {
        heading: "3. How to Claim",
        body: "Submit a request via our Contact page with your Order Code (HTG-...) and a brief description of the issue. Our team will provide return shipping instructions promptly.",
      },
    ],
  },
  "doi-tra": {
    titleVi: "Chính sách đổi trả & hoàn tiền",
    titleEn: "Return & Refund Policy",
    sectionsVi: [
      {
        heading: "1. Điều kiện đổi trả trong 7 ngày",
        body: "HTechGear hỗ trợ đổi sang sản phẩm khác hoặc hoàn tiền trong 7 ngày kể từ ngày nhận hàng nếu sản phẩm còn nguyên tem niêm phong, đầy đủ phụ kiện, hộp và không có dấu hiệu trầy xước vật lý.",
      },
      {
        heading: "2. Hoàn tiền minh bạch",
        body: "Sau khi kiểm tra tình trạng sản phẩm hoàn trả, khoản tiền sẽ được hoàn về tài khoản ngân hàng hoặc ví điện tử của khách hàng trong 3–5 ngày làm việc.",
      },
    ],
    sectionsEn: [
      {
        heading: "1. 7-Day Return Window",
        body: "Products may be exchanged or returned within 7 days of delivery provided the original seal, packaging, and all accessories remain intact without physical damage.",
      },
      {
        heading: "2. Refund Processing",
        body: "Once inspected and approved, refunds are issued to your original bank account or e-wallet within 3–5 business days.",
      },
    ],
  },
  "van-chuyen": {
    titleVi: "Chính sách vận chuyển toàn quốc",
    titleEn: "Nationwide Shipping Policy",
    sectionsVi: [
      {
        heading: "1. Đối tác vận chuyển",
        body: "HTechGear hợp tác với Giao Hàng Nhanh (GHN), Giao Hàng Tiết Kiệm (GHTK) và Viettel Post để giao hàng toàn quốc với quy chuẩn đóng gói chống sốc nhiều lớp.",
      },
      {
        heading: "2. Phí vận chuyển & Miễn phí giao hàng",
        body: "Đơn hàng từ 2.000.000₫ trở lên được MIỄN PHÍ VẬN CHUYỂN toàn quốc. Các đơn hàng dưới mức này được tính phí tự động minh bạch theo khu vực tại bước thanh toán.",
      },
      {
        heading: "3. Thời gian giao hàng dự kiến",
        body: "Nội thành TP.HCM, Hà Nội, Đà Nẵng: 1–2 ngày làm việc. Các tỉnh thành khác: 2–5 ngày làm việc.",
      },
    ],
    sectionsEn: [
      {
        heading: "1. Shipping Partners",
        body: "We partner with GHN, GHTK, and Viettel Post for reliable nationwide delivery with multi-layer shock-proof packaging.",
      },
      {
        heading: "2. Shipping Fees & Free Delivery",
        body: "Orders of 2,000,000 VND or more enjoy FREE nationwide shipping. Rates for smaller orders are calculated transparently at checkout.",
      },
      {
        heading: "3. Estimated Delivery Time",
        body: "Major hubs (HCMC, Hanoi, Da Nang): 1–2 business days. Other provinces: 2–5 business days.",
      },
    ],
  },
  "thanh-toan": {
    titleVi: "Chính sách thanh toán",
    titleEn: "Payment Policy",
    sectionsVi: [
      {
        heading: "1. Các phương thức thanh toán được hỗ trợ",
        body: "HTechGear hỗ trợ Thanh toán khi nhận hàng (COD), Chuyển khoản ngân hàng VietQR, Ví điện tử MoMo và Cổng thanh toán VNPay. Cổng thanh toán thẻ quốc tế (Stripe/OnePay) đang ở trạng thái sẵn sàng kích hoạt.",
      },
      {
        heading: "2. Môi trường thử nghiệm Sandbox",
        body: "Khi cổng thanh toán trực tuyến đang ở chế độ Sandbox (thử nghiệm), hệ thống hiển thị rõ nhãn SANDBOX TEST và không phát sinh giao dịch trừ tiền thật.",
      },
    ],
    sectionsEn: [
      {
        heading: "1. Supported Payment Methods",
        body: "HTechGear supports Cash on Delivery (COD), VietQR Bank Transfer, MoMo Wallet, and VNPay Gateway. International card checkout (Stripe/OnePay) is ready to enable.",
      },
      {
        heading: "2. Sandbox Mode Transparency",
        body: "When online gateways operate in Sandbox mode, all screens clearly display SANDBOX TEST labels and never process live financial charges.",
      },
    ],
  },
  "bao-mat": {
    titleVi: "Chính sách bảo mật thông tin",
    titleEn: "Privacy Policy",
    sectionsVi: [
      {
        heading: "1. Thu thập và sử dụng thông tin",
        body: "Chúng tôi chỉ thu thập thông tin cần thiết (họ tên, email, số điện thoại, địa chỉ giao hàng) nhằm mục đích xử lý đơn hàng, bảo hành và hỗ trợ kỹ thuật.",
      },
      {
        heading: "2. Bảo vệ dữ liệu khách hàng",
        body: "Mật khẩu tài khoản được mã hóa một chiều bằng thuật toán bcrypt. HTechGear cam kết không bán hoặc chia sẻ thông tin cá nhân của khách hàng cho bên thứ ba ngoài mục đích giao vận đơn hàng.",
      },
    ],
    sectionsEn: [
      {
        heading: "1. Data Collection & Usage",
        body: "We collect only the information required (name, email, phone, shipping address) to fulfill orders, manage warranties, and provide customer support.",
      },
      {
        heading: "2. Security Commitment",
        body: "Account passwords are securely hashed with bcrypt. We never sell customer data to third parties.",
      },
    ],
  },
  "dieu-khoan": {
    titleVi: "Điều khoản sử dụng",
    titleEn: "Terms of Service",
    sectionsVi: [
      {
        heading: "1. Quy định chung",
        body: "Khi truy cập và đặt hàng tại HTechGear, quý khách đồng ý tuân thủ các quy định về tài khoản, đặt hàng, thanh toán và chính sách bảo hành được công bố công khai trên hệ thống.",
      },
      {
        heading: "2. Giá bán & Khuyến mãi",
        body: "Giá sản phẩm được niêm yết bằng Việt Nam Đồng (VNĐ). Mã giảm giá (Voucher) áp dụng theo điều kiện giá trị đơn tối thiểu và thời hạn sử dụng cụ thể.",
      },
    ],
    sectionsEn: [
      {
        heading: "1. General Terms",
        body: "By accessing and placing orders on HTechGear, you agree to our published account, ordering, payment, and warranty policies.",
      },
      {
        heading: "2. Pricing & Promotions",
        body: "All prices are listed in Vietnamese Dong (VND). Promotional vouchers are subject to minimum order values and expiration dates.",
      },
    ],
  },
};
