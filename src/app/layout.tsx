import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CAsigma | The AI-First Business OS",
  description: "CAsigma is the all-in-one accounting, compliance, and growth platform for Indian MSMEs. Automate GST, invoicing, and cash flow — powered by AI.",
  keywords: ["CAsigma", "Accounting Software India", "GST Filing AI", "Business Dashboard", "Indian MSME Software", "AI CFO", "Invoice Generator"],
  authors: [{ name: "CAsigma" }],
  openGraph: {
    type: "website",
    url: "https://casigma.vercel.app",
    title: "CAsigma | Run Your Entire Business From One AI Dashboard",
    description: "The all-in-one accounting, compliance, and growth platform for Indian MSMEs. Automate GST, invoicing, and cash flow.",
    siteName: "CAsigma",
    images: [{
      url: "https://casigma.vercel.app/logo.png",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CAsigma | The AI-First Business OS",
    description: "Automate GST, invoicing, and cash flow — powered by AI.",
    images: ["https://casigma.vercel.app/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0" rel="stylesheet" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} font-sans antialiased`}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
