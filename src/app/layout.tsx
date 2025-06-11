import "./globals.css";
import type { Metadata } from "next";
import { Inter as FontSans } from "next/font/google";
import { cn } from "@/lib/utils";
import { ConditionalLayout } from "@/components/layout/conditional-layout";
import { Toaster } from 'react-hot-toast';

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: {
    default: "TixCiné - Premium Movie Experience",
    template: "%s | TixCiné",
  },
  description:
    "Book movie tickets for the latest blockbusters in premium theaters near you",
  keywords: ["movies", "cinema", "tickets", "booking", "film", "entertainment"],
  authors: [
    {
      name: "TixCiné",
      url: "https://tixcine.com",
    },
  ],
  creator: "TixCiné",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://tixcine.com",
    title: "TixCiné - Premium Movie Experience",
    description:
      "Book movie tickets for the latest blockbusters in premium theaters near you",
    siteName: "TixCiné",
  },
  twitter: {
    card: "summary_large_image",
    title: "TixCiné - Premium Movie Experience",
    description:
      "Book movie tickets for the latest blockbusters in premium theaters near you",
    creator: "@tixcine",
  },
  icons: {
    icon: [
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
