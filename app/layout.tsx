import type { Metadata } from 'next';
import '@/styles/globals.css';
import AppShell from '@/components/AppShell';

export const metadata: Metadata = {
  title: "God's Tribe Church · Family Dashboard",
  description:
    "We are God's Tribe — making disciples, planting and strengthening churches. " +
    "A family dashboard for God's Tribe Church, Dar es Salaam, Tanzania.",
  icons: { icon: '/favicon.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
