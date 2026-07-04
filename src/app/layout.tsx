import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

import ConfigureAmplifyClientSide from "@/components/ConfigureAmplifyClientSide";

export const metadata: Metadata = {
  title: "Energy Waste Dashboard",
  description:
    "Smart Home Energy Waste Monitoring and Alert System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
    >
      <body>
        <ConfigureAmplifyClientSide />
        {children}
      </body>
    </html>
  );
}