import type { Metadata } from "next";
import { Poppins, Great_Vibes, Playfair_Display } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { allSuburbs, businessId, siteName, siteUrl } from "@/lib/site";
import { services } from "@/lib/services";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const greatVibes = Great_Vibes({
  variable: "--font-great-vibes",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const siteDescription =
  "Homemade cupcakes, custom cakes, number cakes, cookies and dessert boxes made fresh on Sydney's Northern Beaches. Every order is baked with love and customised to suit your celebration.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `Cupcakes & Custom Cakes Northern Beaches | ${siteName}`,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  keywords: [
    "cupcakes Northern Beaches",
    "custom cakes Northern Beaches",
    "number cakes Northern Beaches",
    "birthday cakes Northern Beaches",
    "dessert boxes Northern Beaches",
    "baby shower cupcakes Northern Beaches",
    "cake delivery Northern Beaches",
    "cakes Manly",
    "cakes Dee Why",
    "cupcakes Mona Vale",
    "It's Zo Delicious",
  ],
  authors: [{ name: siteName }],
  creator: siteName,
  publisher: siteName,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_AU",
    url: siteUrl,
    siteName,
    title: `Cupcakes & Custom Cakes Northern Beaches | ${siteName}`,
    description: siteDescription,
    images: [
      {
        url: "/images/hero/hero-cupcake-box.jpg",
        width: 1536,
        height: 1024,
        alt: "A box of freshly baked cupcakes from It's Zo Delicious",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteName} | Homemade Cupcakes & Custom Cakes`,
    description: siteDescription,
    images: ["/images/hero/hero-cupcake-box.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "food",
  // Google Search Console HTML-tag verification. Set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
  // in Vercel (or verify via DNS TXT instead, which is preferred for a Domain property).
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION && {
    verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION },
  }),
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Bakery",
  "@id": businessId,
  name: siteName,
  description: siteDescription,
  url: siteUrl,
  email: "hello@itszodelicious.com.au",
  telephone: "+61451997323",
  image: `${siteUrl}/images/hero/hero-cupcake-box.jpg`,
  logo: `${siteUrl}/images/logo/logo-square.png`,
  priceRange: "$$",
  servesCuisine: "Desserts",
  currenciesAccepted: "AUD",
  paymentAccepted: "Cash, Bank Transfer",
  founder: { "@type": "Person", name: "Zoe" },
  areaServed: [
    { "@type": "AdministrativeArea", name: "Northern Beaches, Sydney NSW" },
    ...allSuburbs.map((name) => ({ "@type": "City", name: `${name} NSW` })),
  ],
  address: {
    "@type": "PostalAddress",
    addressRegion: "NSW",
    addressLocality: "Northern Beaches",
    addressCountry: "AU",
  },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Cakes, cupcakes & dessert boxes",
    itemListElement: services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.h1, url: `${siteUrl}/${s.slug}` },
    })),
  },
  sameAs: ["https://instagram.com/itszodelicious"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${greatVibes.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Navigation />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
