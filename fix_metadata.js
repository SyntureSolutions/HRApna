const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/layout.js';
let content = fs.readFileSync(filePath, 'utf8');

const replacement = `export const metadata = {
  title: 'WorkAxis | Enterprise HRMS',
  description: 'WorkAxis - Efficient HR and Operations Management. Streamline your payroll, attendance, and HR operations.',
  openGraph: {
    title: 'WorkAxis | Enterprise HRMS',
    description: 'WorkAxis - Efficient HR and Operations Management.',
    url: 'https://workaxis.in',
    siteName: 'WorkAxis',
    images: [
      {
        url: '/opengraph-image.png',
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
    images: ['/opengraph-image.png'],
  },
  icons: { icon: [ { url: '/favicon.ico?v=4', sizes: 'any' }, { url: '/icon.png?v=4', type: 'image/png' } ], apple: '/icon.png?v=4' },
};`;

content = content.replace(/export const metadata = \{[\s\S]*?\};/, replacement);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Updated metadata with OpenGraph tags!");