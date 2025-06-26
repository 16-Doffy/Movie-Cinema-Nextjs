import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter as FontSans } from "next/font/google";
import { cn } from "@/lib/utils";
import { ConditionalLayout } from "@/components/layout/conditional-layout";
import { AuthProviderWrapper } from "./auth-provider";
import AuthHandler from "./AuthHandler";
import ReactQueryProvider from '@/components/providers/ReactQueryProvider';

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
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
        {/* Preconnect to external domains for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" />
        <link rel="preconnect" href="https://api.themoviedb.org" />

        {/* DNS prefetch for external resources */}
        <link rel="dns-prefetch" href="https://www.google-analytics.com" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://connect.facebook.net" />

        {/* Favicon and icons */}
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />

        {/* Additional meta tags for better SEO */}
        <meta
          name="robots"
          content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        />
        <meta
          name="googlebot"
          content="index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1"
        />
        <meta
          name="bingbot"
          content="index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1"
        />

        {/* Geographic targeting */}
        <meta name="geo.region" content="US" />
        <meta name="geo.placename" content="United States" />
        <meta name="geo.position" content="39.78373;-100.445882" />
        <meta name="ICBM" content="39.78373, -100.445882" />

        {/* Language and content */}
        <meta httpEquiv="content-language" content="en" />
        <meta name="language" content="English" />
        <meta name="content-type" content="text/html; charset=UTF-8" />

        {/* Security headers */}
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        <meta httpEquiv="X-Frame-Options" content="DENY" />
        <meta httpEquiv="X-XSS-Protection" content="1; mode=block" />
        <meta name="referrer" content="origin-when-cross-origin" />

        {/* Performance and caching */}
        <meta httpEquiv="Cache-Control" content="public, max-age=31536000" />
        <meta name="expires" content="31536000" />

        {/* Rich snippets structured data */}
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
                    width: 512,
                    height: 512,
                  },
                  sameAs: [
                    "https://www.facebook.com/tixcine",
                    "https://www.twitter.com/tixcine",
                    "https://www.instagram.com/tixcine",
                    "https://www.youtube.com/tixcine",
                  ],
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
          "min-h-screen font-sans antialiased bg-background text-foreground relative overflow-x-hidden",
          fontSans.variable
        )}
      >
        {/* Global subtle bubble pattern background */}
        <div className="fixed inset-0 bg-bubble-pattern-subtle opacity-[0.03] animate-bubble-shift pointer-events-none" />

        <ReactQueryProvider>
          <AuthProviderWrapper>
            <AuthHandler />
            <ConditionalLayout>{children}</ConditionalLayout>
          </AuthProviderWrapper>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
