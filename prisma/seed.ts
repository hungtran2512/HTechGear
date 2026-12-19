import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding HTechGear database...");

  // 1. Seed Demo Users (idempotent via upsert)
  const adminHash = await bcrypt.hash("Admin@123", 10);
  const staffHash = await bcrypt.hash("Staff@123", 10);
  const customerHash = await bcrypt.hash("Demo@123", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@htechgear.vn" },
    update: {
      fullName: "Nguyễn Minh Hoàng (Admin)",
      phone: "0901234567",
      role: "ADMIN",
      isDemo: true,
    },
    create: {
      email: "admin@htechgear.vn",
      passwordHash: adminHash,
      fullName: "Nguyễn Minh Hoàng (Admin)",
      phone: "0901234567",
      role: "ADMIN",
      isDemo: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "staff@htechgear.vn" },
    update: {
      fullName: "Trần Thu Hà (Staff)",
      phone: "0902345678",
      role: "STAFF",
      isDemo: true,
    },
    create: {
      email: "staff@htechgear.vn",
      passwordHash: staffHash,
      fullName: "Trần Thu Hà (Staff)",
      phone: "0902345678",
      role: "STAFF",
      isDemo: true,
    },
  });

  const demoCustomer = await prisma.user.upsert({
    where: { email: "demo@htechgear.vn" },
    update: {
      fullName: "Lê Quốc Bảo (Demo)",
      phone: "0908889999",
      role: "CUSTOMER",
      isDemo: true,
    },
    create: {
      email: "demo@htechgear.vn",
      passwordHash: customerHash,
      fullName: "Lê Quốc Bảo (Demo)",
      phone: "0908889999",
      role: "CUSTOMER",
      isDemo: true,
    },
  });

  // Ensure demo customer has a default address
  const existingAddr = await prisma.address.findFirst({
    where: { userId: demoCustomer.id, isDefault: true },
  });
  if (!existingAddr) {
    await prisma.address.create({
      data: {
        userId: demoCustomer.id,
        recipientName: "Lê Quốc Bảo",
        phone: "0908889999",
        province: "TP. Hồ Chí Minh",
        district: "Quận 1",
        ward: "Phường Bến Nghé",
        street: "68 Nguyễn Huệ, Tòa nhà Tech Tower",
        isDefault: true,
      },
    });
  }

  // 2. Seed 11 Categories
  const categoriesData = [
    {
      slug: "mouse",
      nameVi: "Chuột",
      nameEn: "Gaming & Pro Mice",
      descriptionVi: "Chuột gaming siêu nhẹ, không dây độ trễ thấp và chuột công thái học.",
      descriptionEn: "Ultralight esports wireless mice and ergonomic productivity mice.",
      icon: "Mouse",
      imageUrl: "/images/prod-mouse-1.png",
      sortOrder: 1,
    },
    {
      slug: "keyboard",
      nameVi: "Bàn phím cơ",
      nameEn: "Mechanical Keyboards",
      descriptionVi: "Bàn phím cơ custom nhôm CNC, hot-swap, gasket mount, kết nối 3 mode.",
      descriptionEn: "CNC aluminum custom, hot-swap, gasket-mount tri-mode mechanical keyboards.",
      icon: "Keyboard",
      imageUrl: "/images/prod-keyboard-1.png",
      sortOrder: 2,
    },
    {
      slug: "headset",
      nameVi: "Tai nghe",
      nameEn: "Headsets & Audio",
      descriptionVi: "Tai nghe gaming không dây 2.4GHz và tai nghe kiểm âm audiophile.",
      descriptionEn: "2.4GHz wireless esports headsets and studio audiophile headphones.",
      icon: "Headphones",
      imageUrl: "/images/prod-headset-1.png",
      sortOrder: 3,
    },
    {
      slug: "mousepad",
      nameVi: "Mousepad",
      nameEn: "Mousepads & Deskmats",
      descriptionVi: "Lót chuột tốc độ cao, kiểm soát chuẩn xác và deskmat phủ bàn lớn.",
      descriptionEn: "High-precision esports control pads and extended deskmats.",
      icon: "Square",
      imageUrl: "/images/prod-mousepad-1.png",
      sortOrder: 4,
    },
    {
      slug: "accessories",
      nameVi: "Phụ kiện máy tính",
      nameEn: "PC Accessories",
      descriptionVi: "Giá đỡ laptop nhôm, cáp xoắn aviator và phụ kiện trang trí góc máy.",
      descriptionEn: "Aluminum desk risers, coiled aviator cables, and setup accessories.",
      icon: "Cable",
      imageUrl: "/images/prod-accessory-1.png",
      sortOrder: 5,
    },
    {
      slug: "gamepad",
      nameVi: "Tay cầm chơi game",
      nameEn: "Gamepads & Controllers",
      descriptionVi: "Tay cầm không dây Hall Effect chống trôi cần cho PC, Console & Mobile.",
      descriptionEn: "Wireless Hall-Effect drift-free controllers for PC, Console & Mobile.",
      icon: "Gamepad2",
      imageUrl: "/images/prod-gamepad-1.png",
      sortOrder: 6,
    },
    {
      slug: "monitor",
      nameVi: "Màn hình",
      nameEn: "Monitors",
      descriptionVi: "Màn hình gaming tần số quét cao 240Hz IPS và màn hình đồ họa chuẩn màu.",
      descriptionEn: "High-refresh 240Hz Fast IPS gaming and color-accurate creator monitors.",
      icon: "Monitor",
      imageUrl: "/images/prod-monitor-1.png",
      sortOrder: 7,
    },
    {
      slug: "speaker",
      nameVi: "Loa",
      nameEn: "Desktop Speakers",
      descriptionVi: "Loa kiểm âm để bàn, loa bookshelf Hi-Fi kết nối Bluetooth & USB-C.",
      descriptionEn: "Studio desktop monitors and Hi-Fi bookshelf speakers.",
      icon: "Speaker",
      imageUrl: "/images/prod-speaker-1.png",
      sortOrder: 8,
    },
    {
      slug: "microphone",
      nameVi: "Microphone",
      nameEn: "Microphones",
      descriptionVi: "Micro dynamic & condenser chuyên thu âm podcast, livestream và gaming.",
      descriptionEn: "Broadcast dynamic and condenser microphones for streaming and podcasts.",
      icon: "Mic",
      imageUrl: "/images/prod-mic-1.png",
      sortOrder: 9,
    },
    {
      slug: "webcam",
      nameVi: "Webcam",
      nameEn: "Webcams",
      descriptionVi: "Webcam 4K HDR cảm biến lớn lấy nét tự động cho họp trực tuyến và stream.",
      descriptionEn: "4K HDR large-sensor autofocus webcams for streaming and meetings.",
      icon: "Camera",
      imageUrl: "/images/prod-webcam-1.png",
      sortOrder: 10,
    },
    {
      slug: "other-tech",
      nameVi: "Thiết bị công nghệ khác",
      nameEn: "Other Tech Gear",
      descriptionVi: "Docking station Thunderbolt, hub USB-C và giá treo tai nghe thông minh.",
      descriptionEn: "Thunderbolt docking stations, USB-C hubs, and smart desk gear.",
      icon: "Cpu",
      imageUrl: "/images/prod-hub-1.png",
      sortOrder: 11,
    },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoriesData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoryMap[cat.slug] = saved.id;
  }

  // 3. Seed 8 Brands
  const brandsData = [
    {
      slug: "logitech-g",
      name: "Logitech G",
      logoUrl: "/images/logo.svg",
      description: "Thương hiệu Gaming Gear & phụ kiện làm việc hàng đầu từ Thụy Sĩ.",
    },
    {
      slug: "razer",
      name: "Razer",
      logoUrl: "/images/logo.svg",
      description: "For Gamers. By Gamers. Thiết bị Esports hiệu năng cao.",
    },
    {
      slug: "keychron",
      name: "Keychron",
      logoUrl: "/images/logo.svg",
      description: "Chuyên gia bàn phím cơ custom nhôm CNC và kết nối đa nền tảng.",
    },
    {
      slug: "steelseries",
      name: "SteelSeries",
      logoUrl: "/images/logo.svg",
      description: "Hãng thiết bị âm thanh & phụ kiện Esports danh tiếng Đan Mạch.",
    },
    {
      slug: "asus-rog",
      name: "ASUS ROG",
      logoUrl: "/images/logo.svg",
      description: "Republic of Gamers — Màn hình và gear Esports đỉnh cao.",
    },
    {
      slug: "hyperx",
      name: "HyperX",
      logoUrl: "/images/logo.svg",
      description: "Tai nghe, micro và phụ kiện gaming bền bỉ, tối ưu trải nghiệm.",
    },
    {
      slug: "elgato",
      name: "Elgato",
      logoUrl: "/images/logo.svg",
      description: "Giải pháp webcam 4K, micro và thiết bị sáng tạo nội dung chuyên nghiệp.",
    },
    {
      slug: "ugreen-pro",
      name: "UGREEN Pro",
      logoUrl: "/images/logo.svg",
      description: "Docking station, hub USB-C và phụ kiện workstation cao cấp.",
    },
  ];

  const brandMap: Record<string, string> = {};
  for (const brand of brandsData) {
    const saved = await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: brand,
      create: brand,
    });
    brandMap[brand.slug] = saved.id;
  }

  // 4. Seed 16 Realistic Demo Products (covering all 11 categories, isDemo: true)
  const productsData = [
    {
      sku: "HTG-MS-001",
      slug: "htech-phantom-pro-x-ultralight-wireless-mouse",
      nameVi: "Chuột Gaming Không Dây Siêu Nhẹ Phantom Pro X 4K",
      nameEn: "Phantom Pro X 4K Ultralight Wireless Gaming Mouse",
      brandSlug: "logitech-g",
      categorySlug: "mouse",
      price: 3490000,
      salePrice: 2890000,
      stock: 42,
      images: ["/images/prod-mouse-1.png"],
      specs: {
        "Trọng lượng / Weight": "54g Ultralight",
        "Cảm biến / Sensor": "PAW3950 Pro 30,000 DPI",
        "Polling Rate": "4000Hz Wireless / 8000Hz Wired",
        "Switch": "Optical Gen-3 (90M clicks)",
        "Pin / Battery": "95 giờ (USB-C)",
      },
      descriptionVi:
        "Chuột gaming không dây siêu nhẹ chỉ 54g với cảm biến quang học 30.000 DPI và polling rate 4000Hz, tối ưu cho các tựa game FPS đỉnh cao như Valorant và CS2.",
      descriptionEn:
        "54g ultralight esports wireless mouse powered by a 30,000 DPI optical sensor and 4000Hz wireless polling for zero-latency competitive FPS precision.",
      isFeatured: true,
      isNew: true,
      isPromo: true,
    },
    {
      sku: "HTG-MS-002",
      slug: "ergopro-master-3s-graphite-wireless-mouse",
      nameVi: "Chuột Công Thái Học Không Dây ErgoPro Master 3S Graphite",
      nameEn: "ErgoPro Master 3S Graphite Ergonomic Wireless Mouse",
      brandSlug: "logitech-g",
      categorySlug: "mouse",
      price: 2590000,
      salePrice: 2290000,
      stock: 35,
      images: ["/images/prod-mouse-2.png"],
      specs: {
        "Kết nối / Connectivity": "Bluetooth 5.3 + Bolt Receiver (3 thiết bị)",
        "Cảm biến / Sensor": "Darkfield 8000 DPI (chạy trên kính)",
        "Con lăn / Scroll": "MagSpeed điện từ siêu êm",
        "Switch": "Quiet Click giảm 90% tiếng ồn",
        "Pin / Battery": "Lên đến 70 ngày",
      },
      descriptionVi:
        "Thiết kế công thái học ôm sát lòng bàn tay, con lăn từ tính MagSpeed cuộn 1000 dòng/giây và click siêu êm cho lập trình viên và nhà thiết kế.",
      descriptionEn:
        "Sculpted ergonomic wireless productivity mouse with quiet tactile switches, MagSpeed electromagnetic scroll wheel, and multi-device Flow support.",
      isFeatured: false,
      isNew: false,
      isPromo: true,
    },
    {
      sku: "HTG-KB-001",
      slug: "keychron-q1-pro-max-75-cnc-aluminum-keyboard",
      nameVi: "Bàn Phím Cơ Nhôm CNC Keychron Q1 Pro Max 75% Không Dây",
      nameEn: "Keychron Q1 Pro Max 75% CNC Aluminum Wireless Mechanical Keyboard",
      brandSlug: "keychron",
      categorySlug: "keyboard",
      price: 4990000,
      salePrice: 4490000,
      stock: 24,
      images: ["/images/prod-keyboard-1.png"],
      specs: {
        "Layout": "75% (81 phím + Núm xoay CNC)",
        "Case": "Nhôm CNC 6063 nguyên khối",
        "Mount": "Double-Gasket Mount + Foam Poron",
        "Kết nối / Connectivity": "2.4GHz / Bluetooth 5.1 / USB-C",
        "Keycap & Switch": "PBT Double-shot, Hot-swap 5-pin, QMK/VIA",
      },
      descriptionVi:
        "Bàn phím cơ custom cao cấp với vỏ nhôm CNC 6063 nguyên khối, cấu trúc Double-Gasket cho âm gõ trầm ấm và hỗ trợ tùy biến QMK/VIA toàn diện.",
      descriptionEn:
        "Full CNC 6063 aluminum 75% wireless mechanical keyboard featuring double-gasket acoustics, PBT keycaps, 5-pin hot-swap sockets, and full QMK/VIA programmability.",
      isFeatured: true,
      isNew: true,
      isPromo: true,
    },
    {
      sku: "HTG-KB-002",
      slug: "razer-huntsman-tkl-v3-rapid-trigger-keyboard",
      nameVi: "Bàn Phím Cơ Gaming TKL Huntsman V3 Pro Rapid Trigger",
      nameEn: "Huntsman V3 Pro TKL Rapid Trigger Optical Gaming Keyboard",
      brandSlug: "razer",
      categorySlug: "keyboard",
      price: 5490000,
      salePrice: null,
      stock: 18,
      images: ["/images/prod-keyboard-2.png"],
      specs: {
        "Layout": "Tenkeyless (87 phím)",
        "Switch": "Analog Optical Gen-2 (Rapid Trigger)",
        "Hành trình kích hoạt": "Tùy chỉnh 0.1mm – 4.0mm",
        "LED": "Per-Key RGB Chroma",
        "Kê tay": "Da từ tính đi kèm",
      },
      descriptionVi:
        "Trang bị switch quang học Analog Gen-2 với tính năng Rapid Trigger siêu nhạy, cho phép dừng di chuyển tức thì và phản xạ nhanh hơn đối thủ.",
      descriptionEn:
        "Tournament-grade TKL keyboard with Analog Optical Gen-2 switches, adjustable 0.1mm actuation, and true Rapid Trigger mode for elite esports play.",
      isFeatured: true,
      isNew: false,
      isPromo: false,
    },
    {
      sku: "HTG-HS-001",
      slug: "steelseries-arctis-nova-pro-wireless-cyan",
      nameVi: "Tai Nghe Gaming Không Dây Arctis Nova Pro Wireless",
      nameEn: "Arctis Nova Pro Wireless Esports Headset",
      brandSlug: "steelseries",
      categorySlug: "headset",
      price: 6890000,
      salePrice: 5990000,
      stock: 19,
      images: ["/images/prod-headset-1.png"],
      specs: {
        "Driver": "40mm High-Fidelity Neodymium",
        "Chống ồn": "Active Noise Cancellation (ANC) 4-Mic",
        "Kết nối": "Dual Wireless (2.4GHz + Bluetooth đồng thời)",
        "Micro": "ClearCast Gen-2 khử ồn AI, tháo rời được",
        "Pin": "Hệ thống 2 pin thay nóng Infinity Power",
      },
      descriptionVi:
        "Tai nghe gaming đầu bảng tích hợp chống ồn chủ động ANC, âm thanh vòm 360° Spatial Audio và kết nối đồng thời 2.4GHz cùng Bluetooth.",
      descriptionEn:
        "Flagship dual-wireless esports headset featuring active noise cancellation, 360° spatial audio, detachable AI noise-cancelling mic, and hot-swap battery system.",
      isFeatured: true,
      isNew: true,
      isPromo: true,
    },
    {
      sku: "HTG-HS-002",
      slug: "studio-reference-pro-open-back-headphones",
      nameVi: "Tai Nghe Kiểm Âm Studio Reference Pro Over-Ear",
      nameEn: "Studio Reference Pro Audiophile Over-Ear Headphones",
      brandSlug: "hyperx",
      categorySlug: "headset",
      price: 4290000,
      salePrice: 3890000,
      stock: 15,
      images: ["/images/prod-headset-2.png"],
      specs: {
        "Driver": "50mm Planar-Tuned Dynamic",
        "Trở kháng / Impedance": "80 Ohm",
        "Dải tần / Frequency": "5Hz – 40,000Hz (Hi-Res Audio)",
        "Đệm tai": "Velour thoáng khí cao cấp",
        "Cáp": "3.5mm + Adapter 6.35mm mạ vàng",
      },
      descriptionVi:
        "Chất âm trung thực chuẩn phòng thu, dải âm tách bạch giúp mixing, mastering và thưởng thức nhạc Hi-Res suốt nhiều giờ không mỏi tai.",
      descriptionEn:
        "Hi-Res certified studio reference headphones engineered with 50mm drivers and breathable velour earpads for critical listening, mixing, and mastering.",
      isFeatured: false,
      isNew: false,
      isPromo: true,
    },
    {
      sku: "HTG-MP-001",
      slug: "htech-cybergrid-xl-pro-gaming-mousepad",
      nameVi: "Lót Chuột Cỡ Lớn CyberGrid XL Pro Deskmat (900x400mm)",
      nameEn: "CyberGrid XL Pro Extended Gaming Deskmat (900x400mm)",
      brandSlug: "steelseries",
      categorySlug: "mousepad",
      price: 690000,
      salePrice: 540000,
      stock: 85,
      images: ["/images/prod-mousepad-1.png"],
      specs: {
        "Kích thước": "900 x 400 x 4 mm",
        "Bề mặt": "Vải dệt Micro-Weave cân bằng Speed & Control",
        "Viền": "Bo viền chìm chống sờn (Low-profile stitched)",
        "Đế": "Cao su tự nhiên chống trượt Poron-style",
        "Chống nước": "Phủ nano chống thấm nhẹ",
      },
      descriptionVi:
        "Bề mặt vải Micro-Weave tối ưu cho cả tracking mượt mà và dừng tâm chính xác, độ dày 4mm êm ái kèm bo viền chìm không cấn cổ tay.",
      descriptionEn:
        "Extended 900x400x4mm esports deskmat with balanced micro-weave surface, low-profile stitched edges, and high-grip natural rubber base.",
      isFeatured: false,
      isNew: true,
      isPromo: true,
    },
    {
      sku: "HTG-GP-001",
      slug: "apex-hall-effect-pro-wireless-gamepad",
      nameVi: "Tay Cầm Chơi Game Không Dây Apex Hall-Effect Pro",
      nameEn: "Apex Hall-Effect Pro Wireless Gaming Controller",
      brandSlug: "asus-rog",
      categorySlug: "gamepad",
      price: 1890000,
      salePrice: 1590000,
      stock: 32,
      images: ["/images/prod-gamepad-1.png"],
      specs: {
        "Joystick": "Hall Effect từ tính chống trôi cần 100%",
        "Trigger": "Hall Effect tuyến tính + Khóa Hair-Trigger",
        "Polling Rate": "1000Hz Wired & 2.4GHz",
        "Tương thích": "PC / Nintendo Switch / Android / iOS",
        "Nút phụ": "4 nút macro mặt lưng lập trình được",
      },
      descriptionVi:
        "Tay cầm thế hệ mới sử dụng cảm biến Hall Effect cho cả cần analog lẫn cò trigger, loại bỏ hoàn toàn hiện tượng drift cùng tốc độ phản hồi 1000Hz.",
      descriptionEn:
        "Pro wireless controller equipped with drift-free Hall-Effect joysticks and triggers, 1000Hz polling, and 4 remappable back paddles.",
      isFeatured: true,
      isNew: true,
      isPromo: true,
    },
    {
      sku: "HTG-MN-001",
      slug: "rog-strix-27-qhd-240hz-fast-ips-monitor",
      nameVi: "Màn Hình Gaming ROG Strix 27\" QHD 240Hz Fast IPS 1ms",
      nameEn: "ROG Strix 27\" QHD 240Hz Fast IPS 1ms Gaming Monitor",
      brandSlug: "asus-rog",
      categorySlug: "monitor",
      price: 11990000,
      salePrice: 10490000,
      stock: 12,
      images: ["/images/prod-monitor-1.png"],
      specs: {
        "Kích thước & Độ phân giải": "27 inch QHD (2560 x 1440)",
        "Tấm nền & Tần số quét": "Fast IPS 240Hz, 1ms GTG",
        "Độ phủ màu": "98% DCI-P3, DisplayHDR 400",
        "Đồng bộ hình ảnh": "G-SYNC Compatible & FreeSync Premium",
        "Cổng kết nối": "2x HDMI 2.1, 1x DisplayPort 1.4, USB-C Hub",
      },
      descriptionVi:
        "Màn hình Esports 27 inch độ phân giải 2K sắc nét kết hợp tần số quét 240Hz và độ phủ màu 98% DCI-P3, vừa chiến game mượt vừa làm đồ họa chuẩn màu.",
      descriptionEn:
        "27-inch QHD 240Hz Fast IPS esports monitor delivering 1ms GTG responsiveness, 98% DCI-P3 color gamut, DisplayHDR 400, and ergonomic height-adjustable stand.",
      isFeatured: true,
      isNew: false,
      isPromo: true,
    },
    {
      sku: "HTG-SP-001",
      slug: "acoustic-studio-m40-bookshelf-desktop-speakers",
      nameVi: "Loa Kiểm Âm Để Bàn Studio M40 Hi-Fi Active Speakers",
      nameEn: "Studio M40 Active Hi-Fi Desktop Bookshelf Speakers",
      brandSlug: "elgato",
      categorySlug: "speaker",
      price: 3990000,
      salePrice: 3490000,
      stock: 20,
      images: ["/images/prod-speaker-1.png"],
      specs: {
        "Công suất": "60W RMS (30W x 2 Class-D Amp)",
        "Củ loa": "Woofer 4 inch sợi carbon + Tweeter lụa 1 inch",
        "Kết nối": "USB-C DAC, Bluetooth 5.3 LDAC, Optical, RCA",
        "Dải tần": "52Hz – 20kHz",
        "Vỏ thùng": "Gỗ MDF phủ sơn đen nhám chống cộng hưởng",
      },
      descriptionVi:
        "Cặp loa bookshelf để bàn công suất 60W RMS tích hợp DAC USB-C 24-bit, mang lại âm trường rộng mở, bass chắc gọn cho góc làm việc hiện đại.",
      descriptionEn:
        "Compact 60W RMS active studio desktop speakers with built-in 24-bit USB-C DAC, Bluetooth 5.3 LDAC, and carbon-fiber woofers.",
      isFeatured: false,
      isNew: true,
      isPromo: false,
    },
    {
      sku: "HTG-MC-001",
      slug: "wave-dynamic-pro-usb-c-xlr-broadcast-mic",
      nameVi: "Microphone Thu Âm Dynamic Pro USB-C / XLR Kèm Tay Arm",
      nameEn: "Wave Dynamic Pro USB-C / XLR Broadcast Microphone with Boom Arm",
      brandSlug: "elgato",
      categorySlug: "microphone",
      price: 3790000,
      salePrice: 3290000,
      stock: 26,
      images: ["/images/prod-mic-1.png"],
      specs: {
        "Loại Micro": "Dynamic Cardioid chuyên lọc tạp âm phòng",
        "Kết nối": "Dual Output USB-C (24-bit/96kHz) & XLR",
        "Tích hợp": "Nút Mute cảm ứng, Gain Knob, Jack tai nghe 3.5mm",
        "Phụ kiện": "Kèm Shockmount & Boom Arm kim loại",
        "Tương thích": "Windows / macOS / PS5",
      },
      descriptionVi:
        "Micro dynamic hướng thu cardioid lọc tiếng quạt và bàn phím cơ cực tốt, hỗ trợ cả cắm USB-C tiện lợi lẫn XLR chuyên nghiệp.",
      descriptionEn:
        "Broadcast-grade cardioid dynamic microphone with dual USB-C/XLR outputs, zero-latency headphone monitoring, and included desktop boom arm.",
      isFeatured: true,
      isNew: false,
      isPromo: true,
    },
    {
      sku: "HTG-WC-001",
      slug: "facecam-pro-4k60-hdr-streaming-webcam",
      nameVi: "Webcam Streaming 4K 60fps Facecam Pro Nhôm Nguyên Khối",
      nameEn: "Facecam Pro 4K60 HDR Aluminum Streaming Webcam",
      brandSlug: "elgato",
      categorySlug: "webcam",
      price: 4890000,
      salePrice: 4390000,
      stock: 17,
      images: ["/images/prod-webcam-1.png"],
      specs: {
        "Độ phân giải": "True 4K 60fps / 1080p 60fps HDR",
        "Cảm biến": "Sony STARVIS CMOS 1/1.8 inch",
        "Ống kính": "Khẩu độ f/2.0, 21mm góc rộng 90°",
        "Lấy nét": "Autofocus thông minh + Manual DSLR Control",
        "Kết nối": "USB-C 3.0 tháo rời",
      },
      descriptionVi:
        "Webcam 4K60 thực thụ với cảm biến Sony STARVIS thu sáng vượt trội trong phòng tối, vỏ nhôm phay xước sang trọng và điều khiển ISO/Shutter như máy ảnh.",
      descriptionEn:
        "True 4K60 HDR streaming webcam powered by a large Sony STARVIS sensor, f/2.0 glass lens, aluminum body, and DSLR-style manual camera controls.",
      isFeatured: false,
      isNew: true,
      isPromo: true,
    },
    {
      sku: "HTG-AC-001",
      slug: "aero-cnc-aluminum-dual-desk-riser-stand",
      nameVi: "Kệ Nâng Màn Hình & Laptop Nhôm Nguyên Khối Aero Desk Riser",
      nameEn: "Aero CNC Aluminum Monitor & Laptop Desk Riser Stand",
      brandSlug: "ugreen-pro",
      categorySlug: "accessories",
      price: 1290000,
      salePrice: 990000,
      stock: 50,
      images: ["/images/prod-accessory-1.png"],
      specs: {
        "Chất liệu": "Hợp kim nhôm Anodized dày 4mm",
        "Tải trọng tối đa": "25 kg",
        "Kích thước": "540 x 220 x 85 mm",
        "Tiện ích": "Khoang giấu bàn phím & phụ kiện bên dưới",
        "Màu sắc": "Space Gray / Matte Black",
      },
      descriptionVi:
        "Nâng tầm góc nhìn chuẩn công thái học, giảm mỏi cổ vai gáy và tối ưu không gian gọn gàng dưới màn hình với chất liệu nhôm CNC siêu cứng cáp.",
      descriptionEn:
        "Minimalist anodized CNC aluminum desk riser supporting up to 25kg, elevating monitors to ergonomic eye level while organizing keyboard storage underneath.",
      isFeatured: false,
      isNew: false,
      isPromo: true,
    },
    {
      sku: "HTG-AC-002",
      slug: "procoil-gx16-aviator-usb-c-keyboard-cable",
      nameVi: "Cáp Xoắn Aviator GX16 Bọc Dù ProCoil Cho Bàn Phím Cơ",
      nameEn: "ProCoil Braided Coiled GX16 Aviator USB-C Keyboard Cable",
      brandSlug: "keychron",
      categorySlug: "accessories",
      price: 650000,
      salePrice: null,
      stock: 64,
      images: ["/images/prod-accessory-2.png"],
      specs: {
        "Đầu nối": "USB-C to USB-A + Khớp nối kim loại GX16 Aviator",
        "Vỏ bọc": "2 lớp Paracord + Techflex chống rối, giữ form xoắn",
        "Chiều dài": "1.8m tổng (15cm đoạn xoắn)",
        "Lõi dây": "Đồng nguyên chất 24AWG chống nhiễu 2 lớp",
        "Tương thích": "Mọi bàn phím cơ USB-C",
      },
      descriptionVi:
        "Phụ kiện hoàn thiện góc setup bàn phím cơ với khớp nối kim loại GX16 chắc chắn, vòng xoắn đều tăm tắp và khả năng truyền dữ liệu ổn định.",
      descriptionEn:
        "Double-sleeved Techflex & Paracord coiled USB-C mechanical keyboard cable with detachable CNC metal GX16 aviator connector.",
      isFeatured: false,
      isNew: false,
      isPromo: false,
    },
    {
      sku: "HTG-OT-001",
      slug: "ugreen-pro-10-in-1-thunderbolt-usb-c-dock",
      nameVi: "Docking Station 10-in-1 Thunderbolt / USB-C 100W PD Nhôm",
      nameEn: "10-in-1 Thunderbolt / USB-C 100W PD Aluminum Docking Station",
      brandSlug: "ugreen-pro",
      categorySlug: "other-tech",
      price: 2190000,
      salePrice: 1850000,
      stock: 38,
      images: ["/images/prod-hub-1.png"],
      specs: {
        "Xuất hình ảnh": "2x HDMI 4K60Hz + 1x DisplayPort",
        "Sạc nhanh": "USB-C PD 100W Pass-through",
        "Tốc độ dữ liệu": "3x USB-A/C 10Gbps + SD/TF 4.0 UHS-II",
        "Mạng": "RJ45 Gigabit Ethernet 1000Mbps",
        "Chất liệu": "Vỏ nhôm tản nhiệt nguyên khối",
      },
      descriptionVi:
        "Biến chiếc laptop mỏng nhẹ thành trạm làm việc đa màn hình 4K chỉ với 1 sợi cáp USB-C duy nhất, tích hợp sạc nhanh 100W và mạng LAN Gigabit.",
      descriptionEn:
        "All-in-one aluminum 10-port USB-C docking station with dual 4K60 HDMI, 100W Power Delivery, Gigabit Ethernet, and 10Gbps data ports.",
      isFeatured: true,
      isNew: true,
      isPromo: true,
    },
    {
      sku: "HTG-OT-002",
      slug: "lumina-rgb-cnc-aluminum-headset-stand",
      nameVi: "Giá Treo Tai Nghe Nhôm CNC Lumina RGB Tích Hợp Hub USB",
      nameEn: "Lumina Minimalist RGB Aluminum Headset Stand with USB Hub",
      brandSlug: "razer",
      categorySlug: "other-tech",
      price: 990000,
      salePrice: 790000,
      stock: 45,
      images: ["/images/prod-stand-1.png"],
      specs: {
        "Chất liệu": "Thân nhôm CNC + Đế chống trượt có đối trọng",
        "Đèn LED": "Viền đáy RGB 16.8 triệu màu (chạm cảm ứng đổi chế độ)",
        "Cổng mở rộng": "2x USB 3.0 + 1x Audio 3.5mm DAC",
        "Đệm treo": "Silicone mềm bảo vệ headband tai nghe",
        "Nguồn": "USB-C đi kèm",
      },
      descriptionVi:
        "Giá treo tai nghe tối giản với thân nhôm cứng cáp, viền LED RGB tinh tế ở chân đế và 2 cổng USB 3.0 tiện cắm receiver chuột không dây.",
      descriptionEn:
        "Sleek anodized aluminum headset stand featuring ambient base RGB lighting, silicone headband cushion, and built-in 2-port USB 3.0 hub.",
      isFeatured: false,
      isNew: false,
      isPromo: true,
    },
  ];

  const productMap: Record<string, { id: string; nameVi: string; sku: string; price: number; image: string }> = {};
  for (const p of productsData) {
    const effectivePrice = p.salePrice ?? p.price;
    const saved = await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        slug: p.slug,
        nameVi: p.nameVi,
        nameEn: p.nameEn,
        brandId: brandMap[p.brandSlug],
        categoryId: categoryMap[p.categorySlug],
        price: p.price,
        salePrice: p.salePrice,
        stock: p.stock,
        imagesJson: JSON.stringify(p.images),
        specsJson: JSON.stringify(p.specs),
        descriptionVi: p.descriptionVi,
        descriptionEn: p.descriptionEn,
        isFeatured: p.isFeatured,
        isNew: p.isNew,
        isPromo: p.isPromo,
        isActive: true,
        isDemo: true,
      },
      create: {
        sku: p.sku,
        slug: p.slug,
        nameVi: p.nameVi,
        nameEn: p.nameEn,
        brandId: brandMap[p.brandSlug],
        categoryId: categoryMap[p.categorySlug],
        price: p.price,
        salePrice: p.salePrice,
        stock: p.stock,
        imagesJson: JSON.stringify(p.images),
        specsJson: JSON.stringify(p.specs),
        descriptionVi: p.descriptionVi,
        descriptionEn: p.descriptionEn,
        isFeatured: p.isFeatured,
        isNew: p.isNew,
        isPromo: p.isPromo,
        isActive: true,
        isDemo: true,
      },
    });
    productMap[p.sku] = {
      id: saved.id,
      nameVi: saved.nameVi,
      sku: saved.sku,
      price: effectivePrice,
      image: p.images[0],
    };
  }

  // 5. Seed 3 Demo Vouchers
  const nextYear = new Date();
  nextYear.setFullYear(nextYear.getFullYear() + 1);

  const vouchersData = [
    {
      code: "HTECH10",
      type: "PERCENT",
      value: 10,
      minOrderValue: 1000000,
      maxDiscount: 500000,
      usageLimit: 500,
      usedCount: 12,
      expiresAt: nextYear,
      isActive: true,
      isDemo: true,
    },
    {
      code: "FREESHIP",
      type: "FIXED",
      value: 35000,
      minOrderValue: 500000,
      maxDiscount: 35000,
      usageLimit: 1000,
      usedCount: 28,
      expiresAt: nextYear,
      isActive: true,
      isDemo: true,
    },
    {
      code: "NEWGEAR50K",
      type: "FIXED",
      value: 50000,
      minOrderValue: 600000,
      maxDiscount: 50000,
      usageLimit: 300,
      usedCount: 7,
      expiresAt: nextYear,
      isActive: true,
      isDemo: true,
    },
  ];

  for (const v of vouchersData) {
    await prisma.voucher.upsert({
      where: { code: v.code },
      update: v,
      create: v,
    });
  }

  // 6. Seed 3 Banners (idempotent by deleting/upserting via fixed IDs)
  const bannersData = [
    {
      id: "banner-hero-main",
      titleVi: "Nâng Tầm Góc Máy Esports Chuẩn Pro",
      titleEn: "Elevate Your Pro Esports Battlestation",
      subtitleVi:
        "Bộ sưu tập Gaming Gear 2026: Chuột 4K siêu nhẹ, bàn phím cơ nhôm CNC và màn hình 240Hz chính hãng.",
      subtitleEn:
        "2026 Pro Collection: 4K ultralight mice, CNC mechanical keyboards, and 240Hz Fast IPS monitors.",
      ctaTextVi: "Khám phá ngay",
      ctaTextEn: "Shop Collection",
      ctaLink: "/san-pham",
      imageUrl: "/images/hero-main.png",
      position: "HERO",
      sortOrder: 1,
      isActive: true,
    },
    {
      id: "banner-promo-keyboard",
      titleVi: "Custom Keyboard Season — Giảm Đến 15%",
      titleEn: "Custom Keyboard Season — Up to 15% Off",
      subtitleVi:
        "Trải nghiệm cảm giác gõ Gasket Mount vỏ nhôm CNC, tặng kèm cáp xoắn Aviator cho đơn từ 4 triệu.",
      subtitleEn:
        "Experience CNC aluminum Gasket Mount acoustics. Enter code HTECH10 at checkout.",
      ctaTextVi: "Xem bàn phím cơ",
      ctaTextEn: "Shop Keyboards",
      ctaLink: "/san-pham?category=keyboard",
      imageUrl: "/images/promo-keyboard.png",
      position: "PROMO_1",
      sortOrder: 2,
      isActive: true,
    },
    {
      id: "banner-promo-audio",
      titleVi: "Âm Thanh Studio & Livestream Chuẩn Broadcast",
      titleEn: "Broadcast-Grade Audio & Streaming Setup",
      subtitleVi:
        "Combo Tai nghe ANC + Micro Dynamic USB-C/XLR giúp giọng nói trong trẻo mọi khung giờ.",
      subtitleEn:
        "Pro ANC headsets and dynamic USB-C/XLR microphones engineered for crystal-clear voice.",
      ctaTextVi: "Khám phá âm thanh",
      ctaTextEn: "Explore Audio",
      ctaLink: "/san-pham?category=headset",
      imageUrl: "/images/promo-audio.png",
      position: "PROMO_2",
      sortOrder: 3,
      isActive: true,
    },
  ];

  for (const b of bannersData) {
    await prisma.banner.upsert({
      where: { id: b.id },
      update: b,
      create: b,
    });
  }

  // 7. Seed 4 Tech Blog Posts
  const blogPostsData = [
    {
      slug: "huong-dan-chon-switch-ban-phim-co-cho-nguoi-moi",
      titleVi: "Hướng Dẫn Chọn Switch Bàn Phím Cơ 2026: Linear, Tactile Hay Optical Rapid Trigger?",
      titleEn: "2026 Mechanical Switch Guide: Linear, Tactile, or Optical Rapid Trigger?",
      excerptVi:
        "Phân biệt chi tiết các loại switch phổ biến nhất hiện nay để chọn đúng chiếc bàn phím cơ hợp gu gõ và tựa game bạn chơi.",
      excerptEn:
        "A practical breakdown of linear, tactile, and Rapid Trigger optical switches so you pick the right mechanical keyboard for work and FPS gaming.",
      contentVi:
        "Khi chọn mua bàn phím cơ, switch chính là linh hồn quyết định 70% cảm giác gõ. Switch Linear mang lại hành trình mượt mà, không khấc, cực kỳ được ưa chuộng bởi game thủ và người thích âm gõ thocky trầm ấm. Switch Tactile có khấc phản hồi rõ ràng giúp gõ văn bản chính xác hơn. Trong khi đó, công nghệ Optical/Magnetic Rapid Trigger lại là vũ khí tối thượng cho các tựa game FPS nhờ khả năng tùy chỉnh điểm nhận phím từ 0.1mm.\n\nTại HTechGear, toàn bộ các dòng bàn phím cơ custom đều hỗ trợ Hot-swap 5-pin giúp bạn dễ dàng thay đổi switch bất kỳ lúc nào mà không cần hàn mạch.",
      contentEn:
        "Switches define the feel and sound of any mechanical keyboard. Linear switches deliver smooth, uninterrupted keystrokes ideal for fast gaming and creamy acoustics. Tactile switches provide a subtle bump for confident typing accuracy. Meanwhile, Rapid Trigger optical and magnetic switches give competitive FPS players instant reset speeds down to 0.1mm.\n\nEvery custom keyboard at HTechGear features 5-pin hot-swap sockets so you can customize your typing feel effortlessly.",
      coverImage: "/images/blog-1.png",
      category: "Guides",
      isPublished: true,
      isDemo: true,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    },
    {
      slug: "bi-quyet-setup-goc-lam-viec-minimalist-chuan-tech",
      titleVi: "5 Nguyên Tắc Setup Góc Làm Việc Minimalist Gọn Gàng & Cảm Hứng",
      titleEn: "5 Principles for a Clean, High-Performance Minimalist Tech Desk Setup",
      excerptVi:
        "Từ kệ nâng màn hình nhôm CNC, đi dây ẩn gọn gàng đến lựa chọn docking station 1 sợi cáp duy nhất.",
      excerptEn:
        "From CNC aluminum monitor risers and clean cable management to single-cable Thunderbolt docking stations.",
      contentVi:
        "Một góc làm việc gọn gàng giúp tăng khả năng tập trung và giảm mệt mỏi thị giác rõ rệt. Hãy bắt đầu bằng việc nâng màn hình lên ngang tầm mắt với kệ nhôm Aero Desk Riser, thay thế các thiết bị có dây bằng chuột và bàn phím không dây 3 mode, và gom toàn bộ kết nối màn hình, mạng LAN, sạc 100W vào một chiếc Docking Station Thunderbolt duy nhất.\n\nCuối cùng, bổ sung ánh sáng gián tiếp dịu mắt với tông màu cyan hoặc warm white để tạo chiều sâu cho không gian buổi tối.",
      contentEn:
        "A clutter-free workspace boosts focus and reduces ergonomic fatigue. Start by elevating your display to eye level with an aluminum desk riser, switch to tri-mode wireless peripherals, and consolidate displays, Gigabit Ethernet, and 100W charging into a single USB-C docking station.\n\nFinish with subtle bias lighting to reduce eye strain during late-night coding or gaming sessions.",
      coverImage: "/images/blog-2.png",
      category: "Setup",
      isPublished: true,
      isDemo: true,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
    },
    {
      slug: "tai-sao-chuot-4000hz-polling-rate-thay-doi-cuoc-choi-fps",
      titleVi: "Polling Rate 4000Hz Trên Chuột Không Dây Có Thực Sự Tạo Khác Biệt?",
      titleEn: "Does 4000Hz Wireless Polling Rate Really Matter in Competitive FPS?",
      excerptVi:
        "Phân tích độ trễ khung hình trên màn hình 240Hz và cách tối ưu cảm biến PAW3950 cho trải nghiệm lia tâm mượt nhất.",
      excerptEn:
        "Analyzing frame-pacing on 240Hz monitors and how PAW3950 sensors unlock ultra-smooth micro-adjustments.",
      contentVi:
        "Với màn hình 240Hz, mỗi khung hình chỉ kéo dài 4.16ms. Ở mức polling rate 1000Hz truyền thống, dữ liệu chuột gửi về mỗi 1ms đôi khi vẫn tạo ra micro-stutter nhẹ khi lia tâm tốc độ cao. Nâng cấp lên 4000Hz (0.25ms mỗi lần báo cáo) giúp đường di chuột khớp hoàn hảo với từng khung hình trên màn hình tần số quét cao.\n\nKết hợp cùng trọng lượng siêu nhẹ 54g trên Phantom Pro X, cổ tay bạn sẽ linh hoạt hơn rõ rệt trong các pha flick shot.",
      contentEn:
        "On a 240Hz display, each frame refreshes every 4.16ms. Stepping up from 1000Hz (1ms) to 4000Hz (0.25ms) wireless polling ensures cursor updates stay tightly synchronized with every refresh cycle, eliminating micro-jitter during fast tracking.\n\nPaired with a 54g ultralight shell like the Phantom Pro X, micro-adjustments feel effortless.",
      coverImage: "/images/promo-keyboard.png",
      category: "Review",
      isPublished: true,
      isDemo: true,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8),
    },
    {
      slug: "chon-micro-dynamic-hay-condenser-cho-phong-khong-tieu-am",
      titleVi: "Phòng Chưa Tiêu Âm Nên Chọn Micro Dynamic Hay Condenser?",
      titleEn: "Dynamic vs. Condenser Microphones for Untreated Home Rooms",
      excerptVi:
        "Giải pháp lọc tiếng quạt, tiếng gõ phím cơ hiệu quả mà không cần đầu tư hàng chục triệu vào tiêu âm phòng.",
      excerptEn:
        "How to eliminate keyboard clack and room echo without spending thousands on acoustic foam.",
      contentVi:
        "Sai lầm phổ biến nhất của người mới làm podcast hoặc stream là mua micro condenser quá nhạy trong một căn phòng nhiều tiếng vang. Micro condenser thu rất rõ chi tiết giọng nói nhưng cũng thu luôn tiếng điều hòa, tiếng gõ phím cơ và xe cộ bên ngoài.\n\nNgược lại, micro Dynamic hướng thu Cardioid như Wave Dynamic Pro chỉ tập trung thu âm thanh trong phạm vi 10-15cm trước miệng, giúp giọng nói dày, ấm và cực kỳ sạch tạp âm ngay cả trong phòng ngủ bình thường.",
      contentEn:
        "A common mistake for new streamers and podcasters is buying a hyper-sensitive condenser mic for an untreated room, which picks up mechanical keyboards, PC fans, and echo.\n\nA cardioid dynamic microphone like the Wave Dynamic Pro focuses strictly on sound sources 10–15cm in front of the capsule, giving you rich, broadcast-clean audio in any bedroom.",
      coverImage: "/images/promo-audio.png",
      category: "Audio",
      isPublished: true,
      isDemo: true,
      publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12),
    },
  ];

  for (const post of blogPostsData) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: post,
      create: post,
    });
  }

  // 8. Seed 2 Demo Orders (isDemo: true) for Admin Analytics
  const demoAddressJson = JSON.stringify({
    recipientName: "Lê Quốc Bảo",
    phone: "0908889999",
    province: "TP. Hồ Chí Minh",
    district: "Quận 1",
    ward: "Phường Bến Nghé",
    street: "68 Nguyễn Huệ, Tòa nhà Tech Tower",
  });

  const order1Code = "HTG-DEMO-0001";
  const existingOrder1 = await prisma.order.findUnique({
    where: { orderCode: order1Code },
  });
  if (!existingOrder1) {
    const mouse = productMap["HTG-MS-001"];
    const kb = productMap["HTG-KB-001"];
    const subtotal = mouse.price + kb.price;
    const discountAmount = 500000; // HTECH10 capped at 500k
    const shippingFee = 0;
    const total = subtotal - discountAmount + shippingFee;

    const order1 = await prisma.order.create({
      data: {
        orderCode: order1Code,
        userId: demoCustomer.id,
        status: "DELIVERED",
        subtotal,
        discountAmount,
        shippingFee,
        total,
        voucherCode: "HTECH10",
        paymentMethod: "VNPAY",
        paymentStatus: "SANDBOX_PAID",
        shippingProvider: "GHN",
        trackingCode: "GHN-SBX-8829104",
        shippingStatus: "DELIVERED",
        shippingAddressJson: demoAddressJson,
        note: "Giao giờ hành chính, gọi trước 15 phút.",
        isDemo: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
        items: {
          create: [
            {
              productId: mouse.id,
              productName: mouse.nameVi,
              sku: mouse.sku,
              price: mouse.price,
              quantity: 1,
              imageUrl: mouse.image,
            },
            {
              productId: kb.id,
              productName: kb.nameVi,
              sku: kb.sku,
              price: kb.price,
              quantity: 1,
              imageUrl: kb.image,
            },
          ],
        },
      },
    });

    await prisma.paymentTransaction.create({
      data: {
        orderId: order1.id,
        provider: "VNPAY",
        mode: "SANDBOX",
        amount: total,
        status: "SANDBOX_PAID",
        transactionRef: "VNP-SBX-20260001",
        rawPayloadJson: JSON.stringify({
          vnp_ResponseCode: "00",
          vnp_TransactionStatus: "00",
          sandbox: true,
        }),
      },
    });

    await prisma.shipment.create({
      data: {
        orderId: order1.id,
        provider: "GHN",
        mode: "SANDBOX",
        trackingCode: "GHN-SBX-8829104",
        fee: 0,
        status: "DELIVERED",
        estimatedDelivery: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1),
        rawPayloadJson: JSON.stringify({
          carrier: "GHN",
          service: "Express",
          sandbox: true,
        }),
      },
    });
  }

  const order2Code = "HTG-DEMO-0002";
  const existingOrder2 = await prisma.order.findUnique({
    where: { orderCode: order2Code },
  });
  if (!existingOrder2) {
    const headset = productMap["HTG-HS-001"];
    const pad = productMap["HTG-MP-001"];
    const subtotal = headset.price + pad.price;
    const discountAmount = 50000;
    const shippingFee = 0;
    const total = subtotal - discountAmount + shippingFee;

    const order2 = await prisma.order.create({
      data: {
        orderCode: order2Code,
        userId: demoCustomer.id,
        status: "SHIPPING",
        subtotal,
        discountAmount,
        shippingFee,
        total,
        voucherCode: "NEWGEAR50K",
        paymentMethod: "MOMO",
        paymentStatus: "SANDBOX_PAID",
        shippingProvider: "GHTK",
        trackingCode: "GHTK-SBX-4410293",
        shippingStatus: "IN_TRANSIT",
        shippingAddressJson: demoAddressJson,
        note: "Đơn hàng demo đang vận chuyển.",
        isDemo: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18),
        items: {
          create: [
            {
              productId: headset.id,
              productName: headset.nameVi,
              sku: headset.sku,
              price: headset.price,
              quantity: 1,
              imageUrl: headset.image,
            },
            {
              productId: pad.id,
              productName: pad.nameVi,
              sku: pad.sku,
              price: pad.price,
              quantity: 1,
              imageUrl: pad.image,
            },
          ],
        },
      },
    });

    await prisma.paymentTransaction.create({
      data: {
        orderId: order2.id,
        provider: "MOMO",
        mode: "SANDBOX",
        amount: total,
        status: "SANDBOX_PAID",
        transactionRef: "MOMO-SBX-20260002",
        rawPayloadJson: JSON.stringify({
          resultCode: 0,
          message: "Successful (Sandbox)",
          sandbox: true,
        }),
      },
    });

    await prisma.shipment.create({
      data: {
        orderId: order2.id,
        provider: "GHTK",
        mode: "SANDBOX",
        trackingCode: "GHTK-SBX-4410293",
        fee: 0,
        status: "IN_TRANSIT",
        estimatedDelivery: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
        rawPayloadJson: JSON.stringify({
          carrier: "GHTK",
          service: "Standard",
          sandbox: true,
        }),
      },
    });
  }

  // 9. Seed Default Site Settings
  const siteSettings = [
    {
      key: "store_info",
      valueJson: JSON.stringify({
        name: "HTechGear",
        hotline: "1900 6868",
        email: "support@htechgear.vn",
        address: "68 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh",
        workingHours: "08:30 - 21:30 (Thứ 2 - Chủ Nhật)",
      }),
    },
    {
      key: "shipping_config",
      valueJson: JSON.stringify({
        mode: "SANDBOX",
        freeShippingThreshold: 1500000,
        defaultFee: 35000,
        providers: ["GHN", "GHTK", "VIETTEL_POST"],
      }),
    },
    {
      key: "payment_config",
      valueJson: JSON.stringify({
        mode: "SANDBOX",
        methods: ["COD", "BANK_QR", "MOMO", "VNPAY", "CARD"],
        bankQr: {
          bankId: "MB",
          accountNo: "0988123456",
          accountName: "HTECHGEAR VIETNAM",
        },
      }),
    },
  ];

  for (const s of siteSettings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: { valueJson: s.valueJson },
      create: s,
    });
  }

  // 10. Seed initial AuditLog entry (only if empty)
  const auditCount = await prisma.auditLog.count();
  if (auditCount === 0) {
    await prisma.auditLog.create({
      data: {
        actorId: adminUser.id,
        actorEmail: adminUser.email,
        actorRole: adminUser.role,
        action: "SYSTEM_SEED",
        entityType: "SYSTEM",
        entityId: "initial-seed",
        detailsJson: JSON.stringify({
          categories: categoriesData.length,
          brands: brandsData.length,
          products: productsData.length,
          vouchers: vouchersData.length,
          blogPosts: blogPostsData.length,
          banners: bannersData.length,
        }),
        ipAddress: "127.0.0.1",
      },
    });
  }

  console.log(
    `HTechGear seed complete: ${categoriesData.length} categories, ${brandsData.length} brands, ${productsData.length} demo products, ${vouchersData.length} vouchers, ${blogPostsData.length} blog posts, ${bannersData.length} banners, 3 demo users, 2 demo orders.`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
