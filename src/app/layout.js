import { SessionProvider } from '@/context/SessionContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { Toaster as SonnerToaster } from 'sonner';
import { Toaster } from 'react-hot-toast';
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
  title: 'WorkAxis | Enterprise HRMS',
  description: 'WorkAxis - Efficient HR and Operations Management. Streamline your payroll, attendance, and HR operations.',
  openGraph: {
    title: 'WorkAxis | Enterprise HRMS',
    description: 'WorkAxis - Efficient HR and Operations Management.',
    url: 'https://workaxis.in',
    siteName: 'WorkAxis',
    images: [
      {
        url: '/Workaxis-app-logo.png',
        width: 1200,
        height: 630,
        alt: 'WorkAxis HRMS',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WorkAxis | Enterprise HRMS',
    description: 'WorkAxis - Efficient HR and Operations Management.',
    images: ['/Workaxis-app-logo.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico?v=20', sizes: 'any' },
      { url: '/favicon.png?v=20', type: 'image/png' },
      { url: '/icon.png?v=20', type: 'image/png' }
    ],
    shortcut: '/favicon.ico?v=20',
    apple: '/icon.png?v=20'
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
            <SonnerToaster position="top-right" />
            <Toaster position="top-right" toastOptions={{ duration: 4000, style: { background: '#333', color: '#fff' } }} />
          </LanguageProvider>
        </SessionProvider>
      </body>
    </html>
  );
}

