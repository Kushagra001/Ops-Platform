import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import DarkVeil from "@/components/backgrounds/DarkVeil";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    template: '%s | Business Ops',
    default: 'Unified Operations Platform',
  },
  description: 'Manage bookings, inventory, and automation for your service business.',
  icons: {
    icon: '/favicon.ico', // Ideally place a real favicon in public/
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="fixed inset-0 -z-10 h-full w-full">
          <DarkVeil
            hueShift={0}
            noiseIntensity={0}
            scanlineIntensity={0}
            speed={0.5}
            scanlineFrequency={0}
            warpAmount={0}
          />
        </div>
        {children}
      </body>
    </html>
  );
}
