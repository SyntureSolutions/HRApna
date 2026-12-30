import { SessionProvider } from '@/context/SessionContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { Toaster as SonnerToaster } from 'sonner';
import { Toaster } from 'react-hot-toast';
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
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://hrapna.com'),
  title: 'HR Apna | Enterprise HRMS',
  description: 'HR Apna - Efficient HR and Operations Management. Streamline your payroll, attendance, and HR operations.',
  openGraph: {
    title: 'HR Apna | Enterprise HRMS',
    description: 'HR Apna - Efficient HR and Operations Management.',
    url: 'https://hrapna.com',
    siteName: 'HR Apna',
    images: [
      {
        url: '/brand/hrapna-logo.png',
        width: 1200,
        height: 630,
        alt: 'HR Apna HRMS',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HR Apna | Enterprise HRMS',
    description: 'HR Apna - Efficient HR and Operations Management.',
    images: ['/brand/hrapna-logo.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico?v=22', sizes: 'any' },
      { url: '/favicon.png?v=22', type: 'image/png' },
      { url: '/icon.png?v=22', type: 'image/png' }
    ],
    shortcut: '/favicon.ico?v=22',
    apple: '/icon.png?v=22'
  },
  other: {
    'facebook-domain-verification': 's7gr5ellxhw1guiqlhx1d2r3wmvu6q',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={roboto.variable}>
      <head />
      <body suppressHydrationWarning className={roboto.className}>
        <Script
          src="https://upload-widget.cloudinary.com/global/all.js"
          strategy="lazyOnload"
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

