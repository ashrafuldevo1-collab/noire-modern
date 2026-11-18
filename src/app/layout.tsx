import type { Metadata } from "next";
import { Playfair_Display, Inter, Noto_Serif_Bengali } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const notoBengali = Noto_Serif_Bengali({
  variable: "--font-bengali-display",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const notoBengaliSans = Noto_Serif_Bengali({
  variable: "--font-bengali",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "NOIRÉ — Modern Dining | Premium Restaurant",
  description:
    "A cinematic fine-dining experience where culinary artistry meets timeless sophistication. Fine dining, curated drinks, and an unforgettable ambiance.",
  keywords: ["NOIRÉ", "restaurant", "fine dining", "luxury restaurant", "Dhaka restaurant", "Modern Dining"],
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "NOIRÉ — Modern Dining",
    description: "Where culinary artistry meets timeless sophistication.",
    siteName: "NOIRÉ",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${playfair.variable} ${inter.variable} ${notoBengali.variable} ${notoBengaliSans.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              fontFamily: "var(--font-body)",
            },
          }}
        />
      </body>
    </html>
  );
}
