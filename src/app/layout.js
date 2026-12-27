import { Fraunces, Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Chatbot from "@/components/chatbot/Chatbot";
import { ThemeProvider } from "@/components/theme";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
});
const body = Inter({ variable: "--font-body", subsets: ["latin"] });

export const metadata = {
  title: "BikriNest — Buy & Sell Pre-Owned Products",
  description: "BikriNest is a community marketplace to buy and sell pre-owned products from verified sellers.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col bg-background text-ink dark:bg-coal dark:text-[#f5f0fa]">
        <ThemeProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <Chatbot />
          <Toaster richColors position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}
