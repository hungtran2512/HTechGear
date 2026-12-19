import type { Metadata } from "next";
import { Be_Vietnam_Pro, Space_Grotesk } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "HTechGear — Gaming Gear & Phụ Kiện Công Nghệ Chính Hãng",
    template: "%s | HTechGear",
  },
  description:
    "Hệ thống bán lẻ Gaming Gear, bàn phím cơ, chuột không dây, tai nghe studio, màn hình Esports và phụ kiện setup chính hãng tại Việt Nam.",
  keywords: [
    "HTechGear",
    "Gaming Gear",
    "Bàn phím cơ",
    "Chuột gaming",
    "Tai nghe gaming",
    "Màn hình 240Hz",
    "Phụ kiện máy tính",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${spaceGrotesk.variable} dark`}
    >
      <body className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
