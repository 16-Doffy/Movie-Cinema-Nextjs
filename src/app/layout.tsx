import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter as FontSans } from "next/font/google";
import { cn } from "@/lib/utils";
import { ConditionalLayout } from "@/components/layout/conditional-layout";
import { Toaster } from "react-hot-toast";
import { AuthProviderWrapper } from "./auth-provider";
import AuthHandler from "./AuthHandler";
import ReactQueryProvider from "@/app/providers/ReactQueryProvider";
import RedirectHandler from "@/components/features/search/RedirectHandler/RedirectHandler";
import "@/utils/socketErrorSuppression";
// import { FrontendChatbotWidget } from "@/components/features/frontend-chatbot/FrontendChatbotWidget";

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1.0,
  maximumScale: 5.0,
  minimumScale: 1.0,
  userScalable: true,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  colorScheme: "dark light",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://tixcine.com"),
  title: {
    default: "TixCiné - Premium Movie Experience | Book Cinema Tickets Online",
    template: "%s | TixCiné - Premium Cinema Experience",
  },
  description:
    "Book movie tickets for the latest blockbusters, indie films, and premium cinema experiences. TixCiné offers the best movie theaters with luxury seating, IMAX, 4DX, and more. Find showtimes, reserve seats, and enjoy the ultimate cinema experience.",
  keywords: [
    "movie tickets",
    "cinema booking",
    "film tickets",
    "movie theater",
    "blockbuster movies",
    "IMAX tickets",
    "4DX cinema",
    "premium theater",
    "movie showtimes",
    "seat reservation",
    "entertainment",
    "film screening",
    "cinema experience",
    "movie booking online",
    "theater tickets",
    "latest movies",
    "indie films",
    "documentary screening",
    "family movies",
    "action movies",
    "comedy films",
    "drama movies",
    "horror films",
    "sci-fi movies",
    "romance films",
  ],
  authors: [
    {
      name: "TixCiné Team",
      url: "https://tixcine.com/about",
    },
  ],
  creator: "TixCiné",
  publisher: "TixCiné Entertainment",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  category: "entertainment",
  classification: "Entertainment & Movies",

  // Open Graph metadata for social media sharing
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["vi_VN", "fr_FR", "es_ES"],
    url: "https://tixcine.com",
    siteName: "TixCiné",
    title: "TixCiné - Premium Movie Experience | Book Cinema Tickets Online",
    description:
      "Experience the magic of cinema with TixCiné. Book tickets for the latest movies, enjoy premium seating, and immerse yourself in cutting-edge theater technology. Your ultimate movie destination.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "TixCiné - Premium Cinema Experience",
        type: "image/jpeg",
      },
      {
        url: "/og-image-square.jpg",
        width: 1080,
        height: 1080,
        alt: "TixCiné Logo",
        type: "image/jpeg",
      },
    ],
    videos: [
      {
        url: "/tixcine-trailer.mp4",
        width: 1920,
        height: 1080,
        type: "video/mp4",
      },
    ],
  },

  // Twitter Card metadata
  twitter: {
    card: "summary_large_image",
    site: "@tixcine",
    creator: "@tixcine",
    title: "TixCiné - Premium Movie Experience | Book Cinema Tickets Online",
    description:
      "Book movie tickets for blockbusters, indie films & premium cinema experiences. IMAX, 4DX, luxury seating & more. Your ultimate movie destination.",
    images: [
      {
        url: "/twitter-image.jpg",
        alt: "TixCiné - Premium Cinema Experience",
        width: 1200,
        height: 600,
      },
    ],
  },

  // App-specific metadata
  applicationName: "TixCiné",
  appleWebApp: {
    capable: true,
    title: "TixCiné",
    statusBarStyle: "black-translucent",
    startupImage: [
      {
        url: "/apple-startup-1125x2436.png",
        media:
          "(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3)",
      },
      {
        url: "/apple-startup-1242x2688.png",
        media:
          "(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3)",
      },
    ],
  },

  // Icons and manifest
  icons: {
    icon: [
      { url: "/icon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      {
        url: "/apple-touch-icon-152x152.png",
        sizes: "152x152",
        type: "image/png",
      },
      {
        url: "/apple-touch-icon-120x120.png",
        sizes: "120x120",
        type: "image/png",
      },
      { url: "/apple-touch-icon-76x76.png", sizes: "76x76", type: "image/png" },
    ],
    other: [
      {
        rel: "mask-icon",
        url: "/safari-pinned-tab.svg",
        color: "#dc2626",
      },
    ],
  },

  // Web app manifest
  manifest: "/site.webmanifest",

  // Verification for search engines and analytics
  verification: {
    google: "your-google-site-verification-code",
    yandex: "your-yandex-verification-code",
    yahoo: "your-yahoo-verification-code",
    other: {
      "msvalidate.01": "your-bing-verification-code",
      "facebook-domain-verification": "your-facebook-verification-code",
    },
  },

  // Robots and indexing
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  // Additional metadata
  alternates: {
    canonical: "https://tixcine.com",
    languages: {
      "en-US": "https://tixcine.com",
      "vi-VN": "https://tixcine.com/vi",
      "fr-FR": "https://tixcine.com/fr",
      "es-ES": "https://tixcine.com/es",
    },
    media: {
      "only screen and (max-width: 600px)": "https://m.tixcine.com",
    },
    types: {
      "application/rss+xml": "https://tixcine.com/rss.xml",
    },
  },

  // Archive and other metadata
  archives: ["https://tixcine.com/blog/archive"],
  assets: ["https://assets.tixcine.com"],
  bookmarks: ["https://tixcine.com/bookmarks"],

  // Additional Open Graph properties
  other: {
    "og:price:amount": "10.00",
    "og:price:currency": "USD",
    "og:availability": "instock",
    "og:rating": "4.8",
    "og:rating:scale": "5",
    "og:review_count": "15420",
    "fb:app_id": "your-facebook-app-id",
    "al:ios:app_store_id": "your-ios-app-id",
    "al:android:package": "com.tixcine.app",
    "al:web:url": "https://tixcine.com",
    "article:publisher": "https://www.facebook.com/tixcine",
    "twitter:app:name:iphone": "TixCiné",
    "twitter:app:id:iphone": "your-ios-app-id",
    "twitter:app:name:ipad": "TixCiné",
    "twitter:app:id:ipad": "your-ios-app-id",
    "twitter:app:name:googleplay": "TixCiné",
    "twitter:app:id:googleplay": "com.tixcine.app",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "apple-mobile-web-app-title": "TixCiné",
    "application-name": "TixCiné",
    "msapplication-TileColor": "#dc2626",
    "msapplication-TileImage": "/mstile-144x144.png",
    "msapplication-config": "/browserconfig.xml",
    "theme-color": "#dc2626",
    "color-scheme": "dark light",
    "supported-color-schemes": "dark light",
    referrer: "origin-when-cross-origin",
    "format-detection": "telephone=no, date=no, email=no, address=no",
    browsermode: "application",
    nightmode: "enable/disable",
    layoutmode: "fitscreen/standard",
    imagemode: "force",
    "screen-orientation": "portrait",
    "full-screen": "yes",
    "x5-orientation": "portrait",
    "x5-fullscreen": "true",
    "x5-page-mode": "app",
    "360-fullscreen": "true",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta 
          name="viewport" 
          content="width=device-width, initial-scale=1.0, maximum-scale=5.0, minimum-scale=1.0, viewport-fit=cover" 
        />
        <meta name="theme-color" content="#000000" />
        <meta name="description" content="TixCiné - Premium Movie Experience" />

        {/* Favicon */}
        <link rel="icon" href="/favicon.ico" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon-16x16.png"
        />
        <link rel="manifest" href="/site.webmanifest" />

        {/* Preconnect to external domains for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />

        {/* Structured Data for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://tixcine.com/#organization",
                  name: "TixCiné",
                  url: "https://tixcine.com",
                  logo: {
                    "@type": "ImageObject",
                    url: "https://tixcine.com/logo.png",
                    width: 200,
                    height: 60,
                  },
                  description:
                    "Premium movie experience and cinema ticket booking platform",
                  foundingDate: "2024",
                  address: {
                    "@type": "PostalAddress",
                    streetAddress: "123 Cinema Street",
                    addressLocality: "Movie City",
                    addressRegion: "MC",
                    postalCode: "12345",
                    addressCountry: "US",
                  },
                  contactPoint: {
                    "@type": "ContactPoint",
                    telephone: "+1-555-TIXCINE",
                    contactType: "customer service",
                    availableLanguage: [
                      "English",
                      "Vietnamese",
                      "French",
                      "Spanish",
                    ],
                  },
                },
                {
                  "@type": "WebSite",
                  "@id": "https://tixcine.com/#website",
                  url: "https://tixcine.com",
                  name: "TixCiné",
                  description:
                    "Premium movie experience and cinema ticket booking",
                  publisher: {
                    "@id": "https://tixcine.com/#organization",
                  },
                  potentialAction: [
                    {
                      "@type": "SearchAction",
                      target: {
                        "@type": "EntryPoint",
                        urlTemplate:
                          "https://tixcine.com/search?q={search_term_string}",
                      },
                      "query-input": "required name=search_term_string",
                    },
                  ],
                },
                {
                  "@type": "MovieTheater",
                  "@id": "https://tixcine.com/#movietheater",
                  name: "TixCiné Theaters",
                  description:
                    "Premium movie theaters with luxury seating and cutting-edge technology",
                  url: "https://tixcine.com",
                  telephone: "+1-555-TIXCINE",
                  priceRange: "$10-$25",
                  acceptsReservations: true,
                  currenciesAccepted: "USD",
                  paymentAccepted: [
                    "Cash",
                    "Credit Card",
                    "Debit Card",
                    "PayPal",
                    "Apple Pay",
                    "Google Pay",
                  ],
                  amenityFeature: [
                    {
                      "@type": "LocationFeatureSpecification",
                      name: "IMAX",
                      value: true,
                    },
                    {
                      "@type": "LocationFeatureSpecification",
                      name: "4DX",
                      value: true,
                    },
                    {
                      "@type": "LocationFeatureSpecification",
                      name: "Dolby Atmos",
                      value: true,
                    },
                    {
                      "@type": "LocationFeatureSpecification",
                      name: "Luxury Seating",
                      value: true,
                    },
                  ],
                },
              ],
            }),
          }}
        />
      </head>
      <body
        className={cn(
          "min-h-screen font-sans antialiased bg-background text-foreground relative overflow-x-hidden max-w-[100vw]",
          fontSans.variable
        )}
        suppressHydrationWarning
      >
        <div className="fixed inset-0 bg-bubble-pattern-subtle opacity-[0.03] animate-bubble-shift pointer-events-none" />
        <ReactQueryProvider>
          <AuthProviderWrapper>
            <AuthHandler />
            <RedirectHandler />
            <ConditionalLayout>{children}</ConditionalLayout>
            {/* <FrontendChatbotWidget /> */}
          </AuthProviderWrapper>
        </ReactQueryProvider>
        <Toaster 
          position="top-center"
          reverseOrder={false}
          toastOptions={{
            style: {
              background: 'rgba(0, 0, 0, 0.9)',
              color: '#fff',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              backdropFilter: 'blur(10px)',
              borderRadius: '12px',
              fontSize: '14px',
              maxWidth: '90vw',
            },
            success: {
              iconTheme: {
                primary: '#10B981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#fff',
              },
            },
            duration: 4000,
          }}
        />
      </body>
    </html>
  );
}
