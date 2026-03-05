
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EstetikKart - Modern & Estetik',
  description: 'Curated aesthetic products for modern living.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
        <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
        {/* Midtrans Snap - Sandbox */}
        <script
          type="text/javascript"
          src="https://app.sandbox.midtrans.com/snap/snap.js"
          data-client-key="SB-Mid-client-FBGELqULvvZ8eF0E"
          async
        ></script>
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
