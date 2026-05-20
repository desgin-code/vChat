import Providers from './providers'
import AuthProvider from './components/AuthProvider';
import "./globals.css";

export const metadata = {
  title: 'VChat',
  description: 'Secure chat application',
  manifest: '/manifest.json',
  themeColor: '#124d48',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
}


export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />

      </head>
      <body className='body-pattern'>
        <Providers>

          <AuthProvider>
            {children}

          </AuthProvider>
        </Providers>

      </body>
    </html>
  );
}




