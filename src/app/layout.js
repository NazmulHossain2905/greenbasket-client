import { Geist } from "next/font/google";
import "./globals.css";
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { Toaster } from 'sonner';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import AIChatWidget from '@/components/ai/AIChatWidget';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata = {
  title: "GreenBasket - Smart Grocery Marketplace & Delivery",
  description:
    "Order fresh groceries from trusted local stores. Fast home delivery, secure payments, and an AI grocery assistant.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white">
        <AuthProvider>
          <CartProvider>
            <Toaster richColors position="top-center" toastOptions={{ duration: 3500 }} />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <AIChatWidget />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
