import type { Metadata } from "next";
import localFont from "next/font/local";
import { Special_Elite, Space_Grotesk } from "next/font/google";
import "./globals.css";
import AppProvider from "./providers/AppProvider";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const specialElite = Special_Elite({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-special-elite",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "photoDedeBhai - Classified Photo Intelligence",
  description: "AI-powered facial recognition search. Securely scan, matching event photos to find matches instantly.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} ${specialElite.variable} ${spaceGrotesk.variable} antialiased min-h-screen flex flex-col`}>
        <AppProvider>
          <Navbar />
          <div className="flex-1 flex flex-col w-full">
            {children}
          </div>
          <Footer />
        </AppProvider>
      </body>
    </html>
  );
}

