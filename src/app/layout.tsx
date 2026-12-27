import type { Metadata } from "next";
import { Inter_Tight } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { WixClientContextProvider } from "@/context/wixContext";
const interTight = Inter_Tight({ subsets: ["latin"] });
// import {wixClientContextProvider} from "../context/wixContext"
export const metadata: Metadata = {
  title: "Trenova — Shop the Latest Trends",
  description: "Trenova is your go-to destination for fashion, accessories, and lifestyle products.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${interTight.className} bg-[#F5F3F4] text-[#17131A] antialiased`}>
        <WixClientContextProvider>
          <Navbar />
          {children}
          <Footer />
        </WixClientContextProvider>
      </body>
    </html>
  );
}
