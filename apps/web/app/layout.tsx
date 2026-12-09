import type { Metadata } from "next";
import localFont from "next/font/local";
import { Special_Elite, Space_Grotesk } from "next/font/google";
import "./globals.css";
import AppProvider from "./providers/AppProvider";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "photoDedeBhai - Event photo rooms",
  description: "Create a room, share the code, and help guests find their event photos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-dvh flex flex-col`}>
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

