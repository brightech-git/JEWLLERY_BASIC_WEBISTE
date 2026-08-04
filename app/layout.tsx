
import "./globals.css";
import type { Metadata } from "next";
import AllProviders from "@/frontend/both/provider/AllProvider/AllProvider";
import { cinzel, lora, poppins, cormorantGaramond, plusJakartaSans } from '@/frontend/both/theme/font';

export const metadata: Metadata = {
  title: {
    default: "JAIGURU JEWELLERS",
    template: "%s | JAIGURU JEWELLERS",
  },
  description: "Discover exquisite gems and jewellery at JAIGURU JEWELLERS. Shop rings, necklaces, earrings and more.",
  keywords: ["jewellery", "gems", "rings", "necklaces", "earrings", "gold", "silver", "diamonds"],
  openGraph: {
    siteName: "JAIGURU JEWELLERS",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${lora.variable} ${poppins.variable} ${cormorantGaramond.variable} ${plusJakartaSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <AllProviders>

          {children}
        </AllProviders>
      </body>
    </html>
  );
}
