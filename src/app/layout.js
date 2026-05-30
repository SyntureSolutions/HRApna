import { SessionProvider } from '@/context/SessionContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { Toaster } from 'sonner';
import { Inter } from 'next/font/google';
const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
import './globals.css';
import Script from "next/script";
import { Roboto } from 'next/font/google';

const roboto = Roboto({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-roboto',
});

export const metadata = {
  title: 'WorkAxis HRMS',
  description: 'WorkAxis HRMS - Efficient HR and Operations Management',
  icons: {
    icon: '/WorkAxis-logo-HRMS.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={roboto.variable}>
      <head />
      <body suppressHydrationWarning className={roboto.className}>
        <Script
          src="https://upload-widget.cloudinary.com/global/all.js"
          strategy="afterInteractive"
        />
        <SessionProvider>
          <LanguageProvider>
            {children}
            <Toaster />
          </LanguageProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
