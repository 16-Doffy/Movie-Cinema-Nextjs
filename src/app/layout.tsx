import "./globals.css";
import type { Metadata } from "next";
import { Inter as FontSans } from "next/font/google";
import { cn } from "@/lib/utils";
import { ConditionalLayout } from "@/components/layout/conditional-layout";
<<<<<<< HEAD
import { Toaster } from 'react-hot-toast';
=======
import { AuthProviderWrapper } from "./auth-provider";
import AuthHandler from "./AuthHandler";
>>>>>>> 1797e8ad2218f70b2acc520eeb2c9be5bfb237f2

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
<<<<<<< HEAD
    <html lang="en">
      <body>
        {children}
        <Toaster />
=======
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="shortcut icon" href="/icon.svg" />
      </head>
      <body
        className={cn(
          "min-h-screen font-sans antialiased bg-background text-foreground relative overflow-x-hidden",
          fontSans.variable
        )}
      >
        {/* Global subtle bubble pattern background */}
        <div className="fixed inset-0 bg-bubble-pattern-subtle opacity-[0.03] animate-bubble-shift pointer-events-none" />

        <AuthProviderWrapper>
          <AuthHandler />
          <ConditionalLayout>{children}</ConditionalLayout>
        </AuthProviderWrapper>
>>>>>>> 1797e8ad2218f70b2acc520eeb2c9be5bfb237f2
      </body>
    </html>
  );
}
