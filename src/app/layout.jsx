import Providers from '@/providers';
import './globals.css';

export const metadata = {
  title: 'Freelance Tech — Business Management System',
  description: 'Enterprise ERP & Business Control Suite',
  icons: {
    icon: '/freelance-logo.png',
    shortcut: '/freelance-logo.png',
    apple: '/freelance-logo.png'
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}

