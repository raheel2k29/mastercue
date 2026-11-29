import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Master Cue | Premium Handcrafted Cues • Est. 2024',
  description: 'Design and customize your bespoke Master Cue snooker and pool cue with real-time visual layer preview.',
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.ico',
    apple: '/logo-icon.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-amber-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
