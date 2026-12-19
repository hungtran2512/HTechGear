# HTechGear — Nền tảng Thương mại Điện tử Thiết bị Công nghệ & Gaming Gear

**HTechGear** là hệ thống website thương mại điện tử trọn gói (Full-stack E-Commerce) chuyên kinh doanh thiết bị công nghệ, phụ kiện máy tính và Gaming Gear chính hãng. Dự án được xây dựng trên kiến trúc **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4** và **Prisma ORM**, sẵn sàng vận hành thực tế với đầy đủ trang bán hàng (Storefront), trang quản trị (Admin Portal), tích hợp thanh toán, vận chuyển đa đơn vị, nhập sản phẩm hàng loạt từ Excel/CSV, sao lưu/khôi phục dữ liệu và nhật ký kiểm toán (Audit Log).

---

## Mục lục

1. [Giới thiệu & Tính năng chính](#1-giới-thiệu--tính-năng-chính)
2. [Công nghệ sử dụng & Cấu trúc thư mục](#2-công-nghệ-sử-dụng--cấu-trúc-thư-mục)
3. [Hướng dẫn cài đặt & Chạy trên môi trường Local](#3-hướng-dẫn-cài-đặt--chạy-trên-môi-trường-local)
4. [Tài khoản Demo & Quản lý dữ liệu mẫu (`isDemo`)](#4-tài-khoản-demo--quản-lý-dữ-liệu-mẫu-isdemo)
5. [Cấu hình Database (SQLite Local vs PostgreSQL Production)](#5-cấu-hình-database-sqlite-local-vs-postgresql-production)
6. [Hướng dẫn cấu hình API tích hợp (Sandbox vs Live)](#6-hướng-dẫn-cấu-hình-api-tích-hợp-sandbox-vs-live)
7. [Hướng dẫn nhập sản phẩm hàng loạt bằng Excel/CSV](#7-hướng-dẫn-nhập-sản-phẩm-hàng-loạt-bằng-excelcsv)
8. [Bảo mật, Sao lưu & Khôi phục (Backup/Restore) và Audit Log](#8-bảo-mật-sao-lưu--khôi-phục-backuprestore-và-audit-log)
9. [Hướng dẫn triển khai lên Hosting / VPS thực tế](#9-hướng-dẫn-triển-khai-lên-hosting--vps-thực-tế)

---

## 1. Giới thiệu & Tính năng chính

### Storefront (Trang bán hàng khách hàng)
- **Song ngữ Tiếng Việt / Tiếng Anh (VI/EN):** Chuyển đổi ngôn ngữ tức thì cho giao diện, tên sản phẩm, mô tả, danh mục, banner và bài viết blog.
- **11 Danh mục sản phẩm chuẩn ngành công nghệ:**
  1. Chuột (`mouse`)
  2. Bàn phím cơ (`keyboard`)
  3. Tai nghe (`headset`)
  4. Mousepad (`mousepad`)
  5. Phụ kiện máy tính (`accessories`)
  6. Tay cầm chơi game (`gamepad`)
  7. Màn hình (`monitor`)
  8. Loa (`speaker`)
  9. Microphone (`microphone`)
  10. Webcam (`webcam`)
  11. Thiết bị công nghệ khác (`other-tech`)
- **Tìm kiếm & Bộ lọc nâng cao:** Lọc theo danh mục, thương hiệu, khoảng giá, trạng thái khuyến mãi/nổi bật/mới về, sắp xếp linh hoạt và xem chi tiết thông số kỹ thuật (`specsJson`).
- **Giỏ hàng & Thanh toán (Checkout):** Quản lý giỏ hàng, áp dụng mã giảm giá (Voucher theo `%` hoặc số tiền cố định), tính phí vận chuyển theo tỉnh/thành phố và đơn vị giao hàng, tự động miễn phí vận chuyển cho đơn từ **2.000.000₫**.
- **Tích hợp thanh toán đa phương thức:** COD, Chuyển khoản ngân hàng **VietQR**, Ví **MoMo**, Cổng **VNPay**, và kiến trúc mở rộng sẵn cho thanh toán Thẻ (**Stripe / OnePay**).
- **Tài khoản khách hàng & Tra cứu đơn hàng:** Đăng ký, đăng nhập, quên/đặt lại mật khẩu, quản lý sổ địa chỉ giao hàng, xem lịch sử đơn hàng và tra cứu vận đơn công khai tại `/tra-cuu-don-hang`.
- **Blog công nghệ & SEO:** Chuyên mục bài viết đánh giá, hướng dẫn setup (`/blog`), URL thân thiện SEO (`/san-pham/[slug]`, `/blog/[slug]`), tối ưu metadata trên Next.js App Router.

### Admin Portal (Trang quản trị & Phân quyền)
- **Phân quyền rõ ràng theo vai trò (RBAC):**
  - **`ADMIN` (Quản trị viên):** Toàn quyền truy cập mọi phân hệ: Tổng quan doanh thu, Đơn hàng, Khách hàng, Sản phẩm & Nhập Excel/CSV, Danh mục, Thương hiệu, Mã giảm giá, Giao dịch thanh toán, Vận đơn, Blog, Banner, Cài đặt hệ thống, Sao lưu/Khôi phục và Nhật ký hoạt động (Audit Log).
  - **`STAFF` (Nhân viên vận hành):** Truy cập Tổng quan (`/admin`), xử lý Đơn hàng (`/admin/orders`) và chăm sóc Khách hàng (`/admin/customers`). Không có quyền chỉnh sửa sản phẩm, cấu hình hệ thống, sao lưu hay xem Audit Log.
- **Biểu đồ & Báo cáo trực quan:** Thống kê doanh thu, đơn hàng, khách hàng (tách bạch giữa dữ liệu **Thực tế** và dữ liệu **Demo**), cảnh báo sản phẩm sắp hết hàng (`stock <= 5`), top sản phẩm bán chạy.
- **Vận hành an toàn & Tin cậy:** Sao lưu/khôi phục dữ liệu định dạng JSON, ghi nhận toàn bộ Audit Log theo người thao tác và địa chỉ IP.

---

## 2. Công nghệ sử dụng & Cấu trúc thư mục

### Tech Stack
| Thành phần | Công nghệ / Thư viện |
|---|---|
| **Framework** | Next.js `15.3.2` (App Router), React `19.1.0`, TypeScript `5.8.3` |
| **Giao diện & Biểu đồ** | Tailwind CSS `4.1.7`, Lucide React, Recharts |
| **Cơ sở dữ liệu & ORM** | Prisma `6.6.0` (SQLite mặc định cho Local, hỗ trợ chuyển sang PostgreSQL cho Production) |
| **Xác thực & Bảo mật** | JWT HS256 (`jose`), Cookie `HttpOnly` (`htechgear_session`), `bcryptjs`, `zod` |
| **Nhập liệu Excel/CSV** | SheetJS (`xlsx`) |

### Cấu trúc thư mục chính
```text
htechgear/
├── prisma/
│   ├── schema.prisma          # Định nghĩa 14 model dữ liệu (User, Product, Order, AuditLog...)
│   └── seed.ts                # Script khởi tạo dữ liệu mẫu (11 danh mục, 8 hãng, 16 sản phẩm...)
├── public/
│   └── images/                # Hình ảnh sản phẩm, banner, blog, logo thương hiệu
├── src/
│   ├── app/
│   │   ├── page.tsx           # Trang chủ Storefront
│   │   ├── san-pham/          # Danh sách & Chi tiết sản phẩm (/san-pham, /san-pham/[slug])
│   │   ├── gio-hang/          # Giỏ hàng (/gio-hang)
│   │   ├── thanh-toan/        # Trang đặt hàng & thanh toán (/thanh-toan)
│   │   ├── tra-cuu-don-hang/  # Tra cứu đơn hàng & vận đơn (/tra-cuu-don-hang)
│   │   ├── tai-khoan/         # Đăng nhập, đăng ký, quên mật khẩu, hồ sơ (/tai-khoan/*)
│   │   ├── blog/              # Danh sách & Chi tiết bài viết (/blog, /blog/[slug])
│   │   ├── admin/             # Trang quản trị Admin Portal (/admin/*)
│   │   └── api/               # REST API Routes (auth, products, orders, payments, shipping, admin...)
│   ├── components/
│   │   ├── storefront/        # Header, Footer, HomeView, ProductCard, ProductDetailView...
│   │   ├── admin/             # AdminShell, AdminContext, AdminUI
│   │   └── providers/         # AppProviders (i18n, cart, auth state)
│   └── lib/
│       ├── prisma.ts          # Prisma Client singleton
│       ├── auth.ts            # JWT, Cookie session, RBAC (requireAuth, requireStaffOrAdmin, requireAdmin)
│       ├── payment.ts         # Tích hợp COD, VietQR, MoMo, VNPay & Adapter Thẻ (Stripe/OnePay)
│       ├── shipping.ts        # Tính phí & tạo vận đơn GHN, GHTK, Viettel Post
│       ├── email.ts           # Gửi email giao dịch qua Resend API / Sandbox log
│       ├── backup.ts          # Xuất/Khôi phục JSON backup an toàn
│       ├── audit.ts           # Ghi nhật ký hoạt động AuditLog
│       ├── i18n.ts            # Từ điển song ngữ VI/EN
│       ├── format.ts          # Định dạng tiền tệ, ngày giờ, slugify, safeJsonParse
│       └── api-helpers.ts     # Xử lý lỗi API, phân trang, lấy IP client
├── .env.example               # Mẫu biến môi trường
├── next.config.ts             # Cấu hình Next.js
└── package.json               # Scripts và dependencies
```

---

## 3. Hướng dẫn cài đặt & Chạy trên môi trường Local

### Yêu cầu hệ thống
- **Node.js:** Phiên bản `>= 18.18` hoặc `>= 20.x` (khuyến nghị Node.js 20 LTS hoặc 22 LTS).
- **Trình quản lý gói:** `npm` (đi kèm Node.js).

### Bước 1: Cài đặt thư viện
Di chuyển vào thư mục dự án và cài đặt dependencies:
```bash
cd htechgear
npm install
```

### Bước 2: Cấu hình biến môi trường (`.env`)
Sao chép tệp mẫu `.env.example` thành `.env`:
- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **macOS / Linux:**
  ```bash
  cp .env.example .env
  ```

Mở `.env` và kiểm tra tối thiểu 3 biến quan trọng sau (mặc định đã dùng được ngay cho Local):
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="thay-bang-chuoi-bi-mat-ngau-nhien-dai-toi-thieu-64-ky-tu"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
APP_URL="http://localhost:3000"
```

### Bước 3: Khởi tạo Database & Nạp dữ liệu mẫu
Chạy đồng bộ schema Prisma và nạp dữ liệu mẫu ban đầu:
```bash
npx prisma db push
npx prisma db seed
```
*(Bạn cũng có thể dùng các npm script viết sẵn trong `package.json`: `npm run db:push`, `npm run db:seed`, hoặc `npm run db:reset` để làm mới toàn bộ database).*

### Bước 4: Chạy ứng dụng

- **Chế độ phát triển (Development):**
  ```bash
  npm run dev
  ```
  Truy cập website tại `http://localhost:3000` và trang quản trị tại `http://localhost:3000/admin`.

- **Chế độ Production (Build & Start):**
  ```bash
  npm run build
  npm start
  ```

---

## 4. Tài khoản Demo & Quản lý dữ liệu mẫu (`isDemo`)

### Tài khoản Demo mặc định (tạo bởi `prisma/seed.ts`)
| Vai trò | Email đăng nhập | Mật khẩu | Phạm vi quyền hạn |
|---|---|---|---|
| **Admin** | `admin@htechgear.vn` | `Admin@123` | Toàn quyền quản trị hệ thống |
| **Nhân viên (Staff)** | `staff@htechgear.vn` | `Staff@123` | Tổng quan, Đơn hàng, Khách hàng |
| **Khách hàng** | `demo@htechgear.vn` | `Demo@123` | Mua sắm, quản lý địa chỉ, theo dõi đơn hàng |

**Mã giảm giá mẫu có sẵn để kiểm thử:**
- `HTECH10` — Giảm 10% (tối đa 500.000₫) cho đơn từ 1.000.000₫.
- `FREESHIP` — Giảm 35.000₫ cho đơn từ 500.000₫.
- `NEWGEAR50K` — Giảm 50.000₫ cho đơn từ 600.000₫.

### Phân biệt dữ liệu mẫu (`isDemo: true`) với dữ liệu kinh doanh thực tế
Hệ thống gắn cờ `isDemo: Boolean` trên các bảng `User`, `Product`, `Voucher`, `Order` và `BlogPost`:
- Toàn bộ dữ liệu được tạo từ `prisma/seed.ts` (3 tài khoản demo, 16 sản phẩm mẫu, 3 voucher, 4 bài blog, 2 đơn hàng mẫu `HTG-DEMO-0001` & `HTG-DEMO-0002`) đều mang cờ `isDemo: true`.
- Các sản phẩm nhập từ Excel/CSV, đơn hàng khách đặt mới, tài khoản đăng ký mới mặc định có `isDemo: false`.
- **Trên Dashboard quản trị (`/api/admin/dashboard`):** Doanh thu, số lượng đơn hàng và khách hàng được tách bạch hoàn toàn giữa **Dữ liệu Thực (`realRevenue`, `realOrderCount`, `realCustomerCount`)** và **Dữ liệu Demo (`demoRevenue`, `demoOrderCount`, `demoCustomerCount`)**, giúp không bao giờ cộng nhầm doanh thu thử nghiệm vào báo cáo kinh doanh thật.
- **Lọc dữ liệu mẫu trong API Đơn hàng:** Endpoint `GET /api/admin/orders` hỗ trợ tham số `?demo=exclude` (chỉ xem đơn thật), `?demo=only` (chỉ xem đơn demo) hoặc `?demo=all`.

### Cách dọn sạch dữ liệu mẫu trước khi vận hành thật (Go-Live)
1. Đăng nhập tài khoản Admin và tạo trước **tài khoản Admin thật** của doanh nghiệp (với mật khẩu mạnh, `isDemo: false`).
2. Đăng xuất và kiểm tra đăng nhập bằng tài khoản Admin thật vừa tạo.
3. Mở **Prisma Studio** để rà soát và xóa các bản ghi `isDemo = true`:
   ```bash
   npx prisma studio
   ```
   Hoặc chạy lệnh SQL xóa trực tiếp trên Database (theo đúng thứ tự khóa ngoại):
   ```sql
   DELETE FROM "Order" WHERE "isDemo" = true;
   DELETE FROM "Product" WHERE "isDemo" = true;
   DELETE FROM "Voucher" WHERE "isDemo" = true;
   DELETE FROM "BlogPost" WHERE "isDemo" = true;
   DELETE FROM "User" WHERE "isDemo" = true;
   ```
   *(Lưu ý: Danh mục `Category` và Thương hiệu `Brand` không gắn cờ `isDemo` nên vẫn được giữ lại làm khung danh mục chuẩn cho cửa hàng).*

---

## 5. Cấu hình Database (SQLite Local vs PostgreSQL Production)

### SQLite (Mặc định cho Local Development)
Phù hợp để cài đặt nhanh trên máy cá nhân mà không cần cài dịch vụ database riêng:
- `prisma/schema.prisma`:
  ```prisma
  datasource db {
    provider = "sqlite"
    url      = env("DATABASE_URL")
  }
  ```
- `.env`:
  ```env
  DATABASE_URL="file:./dev.db"
  ```

### Chuyển sang PostgreSQL (Khuyến nghị cho Production)
Khi triển khai lên VPS hoặc Cloud (Supabase, Neon, RDS, Railway, PostgreSQL tự host):

1. Mở tệp `prisma/schema.prisma` và đổi `provider` từ `"sqlite"` sang `"postgresql"`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Cập nhật `DATABASE_URL` trong `.env`:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/htechgear?schema=public"
   ```
3. Sinh lại Prisma Client và đẩy schema lên PostgreSQL:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
   *(Nếu muốn dùng Prisma Migrations chuẩn cho môi trường đội nhóm/production, chạy `npx prisma migrate deploy` thay cho `db push` sau khi đã tạo migration).*

---

## 6. Hướng dẫn cấu hình API tích hợp (Sandbox vs Live)

Mọi cổng thanh toán, đơn vị vận chuyển và dịch vụ email trong HTechGear đều được thiết kế theo nguyên tắc **Sandbox mặc định — Tự động chuyển sang Live khi cấu hình đủ khóa API thật**. Bạn có thể kiểm tra trạng thái Sandbox/Live trực tiếp tại trang `/admin/settings` (`GET /api/admin/settings`).

### 6.1. Thanh toán (`src/lib/payment.ts`)

| Phương thức | Mã | Chế độ mặc định | Biến môi trường kích hoạt chế độ **LIVE** |
|---|---|---|---|
| **Thanh toán khi nhận hàng** | `COD` | `LIVE` | Hoạt động ngay, không cần API key |
| **Chuyển khoản VietQR** | `BANK_QR` | `SANDBOX` | `VIETQR_BANK_ID`, `VIETQR_ACCOUNT_NO`, `VIETQR_ACCOUNT_NAME` |
| **Ví MoMo** | `MOMO` | `SANDBOX` | `MOMO_PARTNER_CODE`, `MOMO_ACCESS_KEY`, `MOMO_SECRET_KEY` |
| **Cổng VNPay** | `VNPAY` | `SANDBOX` | `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, `VNPAY_URL`, `VNPAY_RETURN_URL` |
| **Thẻ Quốc tế / Nội địa** | `CARD` | `SANDBOX` | `STRIPE_SECRET_KEY` hoặc `ONEPAY_MERCHANT_ID` |

**Chi tiết cấu hình các biến môi trường thanh toán:**
```env
# URL công khai của website (dùng tạo link callback/IPN/redirect)
NEXT_PUBLIC_APP_URL="https://htechgear.vn"

# VietQR (tự động sinh mã QR động qua img.vietqr.io)
VIETQR_BANK_ID="MB"                      # Mã ngân hàng chuẩn Napas (MB, VCB, TCB, ACB, BIDV...)
VIETQR_ACCOUNT_NO="0988123456"           # Số tài khoản nhận tiền thật
VIETQR_ACCOUNT_NAME="HTECHGEAR VIETNAM"  # Tên chủ tài khoản không dấu

# MoMo E-Wallet (HMAC-SHA256)
MOMO_PARTNER_CODE="your_momo_partner_code"
MOMO_ACCESS_KEY="your_momo_access_key"
MOMO_SECRET_KEY="your_momo_secret_key"

# VNPay (HMAC-SHA512)
VNPAY_TMN_CODE="your_vnpay_tmn_code"
VNPAY_HASH_SECRET="your_vnpay_hash_secret"
VNPAY_URL="https://pay.vnpayment.vn/vpcpay.html"   # Sandbox: https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
VNPAY_RETURN_URL="https://htechgear.vn/tai-khoan"

# Bảo mật Webhook thanh toán tùy chỉnh (tùy chọn)
PAYMENT_WEBHOOK_SECRET="chuoi-bi-mat-xac-thuc-webhook"
```

- **Kiểm thử trong chế độ Sandbox:** Khi chưa cấu hình khóa thật, giao dịch mang trạng thái `SANDBOX_PENDING` và có thể xác nhận giả lập qua `POST /api/payments/sandbox-confirm` (trạng thái chuyển sang `SANDBOX_PAID`, **tuyệt đối không** đánh dấu thành `PAID` của giao dịch thật và bị chặn hoàn toàn trên giao dịch `LIVE`).
- **Webhook nhận kết quả thanh toán (IPN):** Cấu hình URL `POST https://<domain>/api/payments/webhook` trên trang quản trị đối tác. Hệ thống tự động kiểm tra chữ ký HMAC-SHA256 (MoMo), HMAC-SHA512 (VNPay) hoặc `PAYMENT_WEBHOOK_SECRET` qua header `x-payment-signature` và cập nhật trạng thái đơn hàng sang `CONFIRMED` khi thanh toán thành công.
- **Mở rộng cổng thanh toán Thẻ (Stripe / OnePay):** Dự án đã định nghĩa sẵn interface `CardGatewayAdapter` và lớp `StripeOnePayAdapter` trong `src/lib/payment.ts`. Để kích hoạt thanh toán thẻ thật:
  1. Thiết lập `STRIPE_SECRET_KEY` (cho Stripe) hoặc `ONEPAY_MERCHANT_ID` (cho OnePay) trong `.env`.
  2. Cài đặt SDK chính thức (ví dụ `npm install stripe`) và cập nhật phương thức `createCheckoutSession()` trong `StripeOnePayAdapter` để gọi API tạo phiên thanh toán và trả về `paymentUrl`.
  3. Cấu hình webhook của Stripe/OnePay trỏ về `/api/payments/webhook` và bổ sung hàm xác thực chữ ký tương ứng trong `verifyWebhookSignature()`.

### 6.2. Vận chuyển đa đơn vị (`src/lib/shipping.ts`)

Hỗ trợ đồng thời **Giao Hàng Nhanh (GHN)**, **Giao Hàng Tiết Kiệm (GHTK)** và **Viettel Post**. Tự động áp dụng miễn phí vận chuyển cho đơn hàng có tổng tiền hàng `>= 2.000.000₫`.

```env
# Giao Hàng Nhanh (GHN)
GHN_API_TOKEN="your_ghn_token"
GHN_SHOP_ID="your_ghn_shop_id"
GHN_API_URL="https://online-gateway.ghn.vn/shiip/public-api"  # Tùy chọn: gọi API tính phí trực tiếp

# Giao Hàng Tiết Kiệm (GHTK)
GHTK_API_TOKEN="your_ghtk_token"

# Viettel Post
VIETTEL_POST_TOKEN="your_viettel_post_token"

# Khóa bí mật xác thực Webhook vận chuyển (header: x-webhook-secret)
SHIPPING_WEBHOOK_SECRET="chuoi-bi-mat-shipping-webhook"
```

- **Tính phí vận chuyển:** `POST /api/shipping/calculate` — Nhận `province`, `district`, `ward`, `weightGrams`, `subtotal` và trả về bảng giá kèm thời gian giao dự kiến của cả 3 đơn vị (tự động fallback mượt sang công thức tính phí nội thành/liên tỉnh nếu API đối tác gặp sự cố mạng).
- **Tạo vận đơn & Đồng bộ trạng thái:** Khi đơn hàng được tạo/xác nhận, mã vận đơn được sinh tự động (tiền tố `GHNSBX...` ở Sandbox và `GHN...` / `GHTK...` / `VTP...` ở Live).
- **Webhook cập nhật trạng thái giao hàng:** `POST /api/shipping/webhook`
  - Gửi kèm header `x-webhook-secret` khớp với `SHIPPING_WEBHOOK_SECRET`.
  - Payload mẫu:
    ```json
    {
      "provider": "GHN",
      "trackingCode": "GHN8829104",
      "status": "DELIVERED"
    }
    ```
  - Hệ thống tự động ánh xạ trạng thái hãng vận chuyển sang trạng thái đơn hàng (`READY_TO_PICK`/`PICKING` -> `PACKING`, `PICKED`/`TRANSPORTING`/`DELIVERING`/`IN_TRANSIT` -> `SHIPPING`, `DELIVERED` -> `DELIVERED`, `CANCELLED`/`RETURNED` -> `CANCELLED`).

### 6.3. Email giao dịch (`src/lib/email.ts`)

Gửi email xác nhận đơn hàng (`sendOrderConfirmationEmail`) và email đặt lại mật khẩu (`sendPasswordResetEmail`):
- **Chế độ Live với Resend (được tích hợp sẵn):**
  ```env
  RESEND_API_KEY="re_xxxxxxxxxxxxxxxxxxxxxxxxx"
  EMAIL_FROM="HTechGear <no-reply@htechgear.vn>"
  ```
- **Chế độ Sandbox (mặc định khi chưa cấu hình `RESEND_API_KEY`):** Email được ghi log an toàn ra console máy chủ (`[Email SANDBOX]`), đảm bảo luồng đặt hàng và quên mật khẩu hoạt động trơn tru trên Local.
- **Mở rộng SMTP doanh nghiệp:** Tệp `.env.example` đã chuẩn bị sẵn các biến `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` trong trường hợp bạn muốn tích hợp thêm `nodemailer` vào hàm `sendEmail()` tại `src/lib/email.ts`.

---

## 7. Hướng dẫn nhập sản phẩm hàng loạt bằng Excel/CSV

Trang quản trị cung cấp tính năng nhập hàng loạt sản phẩm từ tệp **`.xlsx`** hoặc **`.csv`** tại mục **Quản trị -> Sản phẩm & Nhập Excel** (`/admin/products`).

### API Endpoints
- **Tải tệp CSV mẫu:** `GET /api/admin/products/import` (tải xuống tệp `htechgear-products-template.csv`).
- **Tải lên tệp nhập dữ liệu:** `POST /api/admin/products/import` (`multipart/form-data` với trường `file`).

### Cấu trúc cột chuẩn
| Tên cột | Bắt buộc | Kiểu dữ liệu | Mô tả & Quy tắc xử lý |
|---|---|---|---|
| `sku` | Có | Chuỗi | Mã SKU duy nhất (tự động viết hoa). Nếu SKU đã tồn tại hệ thống sẽ **cập nhật**, nếu chưa có sẽ **tạo mới** (`isDemo: false`). |
| `nameVi` | Có | Chuỗi | Tên sản phẩm tiếng Việt (hỗ trợ tên cột thay thế `name_vi`, `name`). |
| `nameEn` | Không | Chuỗi | Tên sản phẩm tiếng Anh (nếu bỏ trống sẽ tự lấy theo `nameVi`). |
| `brandSlug` | Không | Chuỗi | Slug thương hiệu trong DB (vd: `logitech-g`, `razer`, `keychron`, `steelseries`, `asus-rog`, `hyperx`, `elgato`, `ugreen-pro`). |
| `categorySlug` | Không | Chuỗi | Slug danh mục trong DB (vd: `mouse`, `keyboard`, `headset`, `mousepad`, `accessories`, `gamepad`, `monitor`, `speaker`, `microphone`, `webcam`, `other-tech`). |
| `price` | Có | Số nguyên (`> 0`) | Giá niêm yết (VND), ví dụ `3490000`. |
| `salePrice` | Không | Số nguyên | Giá khuyến mãi (VND). Để trống nếu không giảm giá. |
| `stock` | Không | Số nguyên (`>= 0`) | Số lượng tồn kho (mặc định `0`). |
| `descriptionVi` | Không | Chuỗi | Mô tả sản phẩm tiếng Việt. |
| `descriptionEn` | Không | Chuỗi | Mô tả sản phẩm tiếng Anh. |
| `images` | Không | Chuỗi URL | Danh sách đường dẫn ảnh, nhiều ảnh ngăn cách bằng dấu `\|` hoặc `,`. |
| `isFeatured` | Không | Boolean | `true` / `1` để đánh dấu sản phẩm nổi bật. |
| `isNew` | Không | Boolean | `true` / `1` để gắn nhãn sản phẩm mới. |
| `isPromo` | Không | Boolean | `true` / `1` để đưa vào danh sách khuyến mãi. |

> **Lưu ý:** Sau khi nhập xong, hệ thống trả về báo cáo chi tiết số dòng tạo mới (`created`), cập nhật (`updated`), lỗi (`failed` kèm số dòng và lý do) và tự động ghi vào Audit Log (`ADMIN_PRODUCTS_BULK_IMPORT`).

---

## 8. Bảo mật, Sao lưu & Khôi phục (Backup/Restore) và Audit Log

### Cơ chế bảo mật tích hợp
- **Xác thực phiên làm việc:** JWT ký bằng thuật toán **HS256** (`jose`), lưu trong cookie `htechgear_session` với cờ `HttpOnly`, `SameSite=Lax`, `Secure` (tự động bật khi `NODE_ENV=production`), thời hạn 7 ngày. Mỗi request đều đối chiếu lại trạng thái và vai trò mới nhất của người dùng trong Database.
- **Bảo vệ mật khẩu & Đầu vào:** Mật khẩu băm bằng `bcryptjs` (salt rounds = 10); toàn bộ payload API được kiểm tra chặt chẽ bằng **Zod**; truy vấn Database hoàn toàn qua Prisma ORM chống SQL Injection.
- **Phân quyền tầng API:** Mọi route nhạy cảm đều được bảo vệ bởi `requireAuth()`, `requireStaffOrAdmin()` hoặc `requireAdmin()` tại `src/lib/auth.ts`.
- **An toàn Webhook:** Kiểm tra chữ ký HMAC/Secret trên cả Payment Webhook và Shipping Webhook ở chế độ `LIVE`.

### Sao lưu & Khôi phục dữ liệu (`src/lib/backup.ts`)
Chỉ tài khoản **`ADMIN`** mới có quyền truy cập tại `/admin/settings` hoặc qua API `/api/admin/backup`:
- **Xuất bản sao lưu (Backup):** `GET /api/admin/backup?download=1`
  - Xuất tệp `htechgear-backup-YYYY-MM-DD.json` (phiên bản schema `1.0.0`) chứa toàn bộ `categories`, `brands`, `products`, `vouchers`, `banners`, `blogPosts` và `siteSettings`.
  - **Tự động loại trừ thông tin nhạy cảm:** Các khóa cài đặt chứa `smtp_password`, `api_secret`, `webhook_secret`, `jwt_secret` bị lọc bỏ khỏi tệp backup để tránh rò rỉ khóa bí mật.
- **Khôi phục dữ liệu (Restore):** `POST /api/admin/backup`
  - Gửi JSON backup lên hệ thống; toàn bộ quá trình khôi phục chạy trong `prisma.$transaction` (cơ chế `upsert`), đảm bảo tính toàn vẹn dữ liệu nếu xảy ra lỗi giữa chừng.
- **Khuyến nghị Production:** Ngoài tính năng JSON Backup trên Admin, nên thiết lập cronjob chạy `pg_dump` hàng ngày đối với cơ sở dữ liệu PostgreSQL để sao lưu toàn bộ bao gồm đơn hàng, giao dịch và tài khoản khách hàng.

### Nhật ký hoạt động (Audit Log — `src/lib/audit.ts`)
- Mọi hành động quan trọng (khởi tạo hệ thống, cập nhật cài đặt, nhập Excel/CSV, xuất/khôi phục backup, webhook thanh toán/vận chuyển, xác nhận sandbox, thao tác quản trị...) đều được lưu vào bảng `AuditLog` cùng thông tin `actorEmail`, `actorRole`, `action`, `entityType`, `entityId`, `detailsJson`, `ipAddress` và thời gian.
- Tra cứu phân trang và lọc theo `action`, `entityType`, `actorEmail` tại `GET /api/admin/audit-logs` hoặc trên giao diện Admin.

---

## 9. Hướng dẫn triển khai lên Hosting / VPS thực tế

### Phương án A: Triển khai nhanh lên Vercel + PostgreSQL Cloud (Neon / Supabase)
1. Chuyển `provider = "postgresql"` trong `prisma/schema.prisma` (xem [Mục 5](#5-cấu-hình-database-sqlite-local-vs-postgresql-production)) và đẩy mã nguồn lên GitHub/GitLab.
2. Tạo dự án mới trên [Vercel](https://vercel.com), chọn thư mục gốc dự án (`htechgear`).
3. Khai báo toàn bộ biến môi trường Production trong **Project Settings -> Environment Variables**:
   - `DATABASE_URL` (chuỗi kết nối PostgreSQL từ Neon/Supabase)
   - `JWT_SECRET` (chuỗi ngẫu nhiên >= 64 ký tự)
   - `NEXT_PUBLIC_APP_URL` và `APP_URL` (tên miền thật, vd: `https://htechgear.vn`)
   - Các khóa Live cho VietQR, MoMo, VNPay, GHN/GHTK/Viettel Post, `RESEND_API_KEY` và `EMAIL_FROM`.
4. Cấu hình Build Command:
   ```bash
   npx prisma generate && npx prisma db push && npm run build
   ```
5. Nhấn **Deploy** và trỏ tên miền chính thức trên Vercel.

---

### Phương án B: Triển khai lên VPS Ubuntu (Node.js + PostgreSQL + PM2 + Nginx + SSL)

#### 1. Cài đặt môi trường trên Ubuntu 22.04 / 24.04
```bash
sudo apt update && sudo apt upgrade -y
# Cài đặt Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs postgresql postgresql-contrib nginx certbot python3-certbot-nginx git
# Cài đặt PM2 toàn cục
sudo npm install -g pm2
```

#### 2. Tạo Database PostgreSQL
```bash
sudo -u postgres psql
```
Trong giao diện `psql`, chạy:
```sql
CREATE DATABASE htechgear;
CREATE USER htechgear_user WITH ENCRYPTED PASSWORD 'MatKhauManhCuaBan123!';
GRANT ALL PRIVILEGES ON DATABASE htechgear TO htechgear_user;
\c htechgear
GRANT ALL ON SCHEMA public TO htechgear_user;
\q
```

#### 3. Cài đặt mã nguồn & Build ứng dụng
```bash
sudo mkdir -p /var/www/htechgear
sudo chown -R $USER:$USER /var/www/htechgear
cd /var/www/htechgear
# Clone mã nguồn vào /var/www/htechgear, sau đó:
npm ci
cp .env.example .env
nano .env
```
Cập nhật `.env` với `DATABASE_URL="postgresql://htechgear_user:MatKhauManhCuaBan123!@127.0.0.1:5432/htechgear?schema=public"`, `JWT_SECRET` mạnh, `NEXT_PUBLIC_APP_URL="https://htechgear.vn"` và các khóa API thật. Đảm bảo `prisma/schema.prisma` đã chuyển sang `provider = "postgresql"`.

Sau đó chạy khởi tạo database và build:
```bash
npx prisma generate
npx prisma db push
npm run build
```

#### 4. Chạy ứng dụng bền bỉ với PM2
```bash
NODE_ENV=production pm2 start npm --name "htechgear" -- start
pm2 save
pm2 startup
```
*(Kiểm tra log bất kỳ lúc nào với `pm2 logs htechgear` và khởi động lại khi cập nhật code với `pm2 restart htechgear`).*

#### 5. Cấu hình Nginx Reverse Proxy
Tạo tệp cấu hình `/etc/nginx/sites-available/htechgear`:
```nginx
server {
    listen 80;
    server_name htechgear.vn www.htechgear.vn;

    client_max_body_size 20M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```
Kích hoạt cấu hình Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/htechgear /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 6. Cài đặt chứng chỉ SSL miễn phí (Let's Encrypt)
```bash
sudo certbot --nginx -d htechgear.vn -d www.htechgear.vn
```
Certbot sẽ tự động cấu hình HTTPS, chuyển hướng HTTP -> HTTPS và gia hạn chứng chỉ định kỳ.

---

**HTechGear** — Xây dựng cho hiệu năng, tối ưu cho vận hành thương mại điện tử thực tế.
