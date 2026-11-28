import type { Metadata } from "next";
import { Onest } from "next/font/google";
import "./globals.css";

const onest = Onest({
  subsets: ["latin"],
  variable: "--font-onest",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Halcyon — Your 3 AM AI On-Call Engineer",
  description:
    "Autonomous incident triage, zero-trust secret scrubbing, Olostep live vendor outage scraping, and Gemini code hotfix synthesis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${onest.variable}`}>
      <body className="min-h-screen bg-[#0A0A0B] text-[#F4F4F5] antialiased selection:bg-[#E0231C]/30 selection:text-white font-sans">
        {children}
      </body>
    </html>
  );
}
