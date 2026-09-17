import type { Metadata } from "next";
import { Poppins, Great_Vibes, Playfair_Display } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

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

const siteUrl = "https://itszodelicious.com.au";
const siteName = "It's Zo Delicious";
const siteDescription =
  "Homemade cupcakes, custom cakes, number cakes, cookies and dessert boxes made fresh on Sydney's Northern Beaches. Every order is baked with love and customised to suit your celebration.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} | Homemade Cupcakes & Custom Cakes — Northern Beaches Sydney`,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  keywords: [
    "cupcakes Northern Beaches",
    "custom cakes Sydney",
    "number cakes",
    "birthday cakes Northern Beaches",
    "dessert boxes Sydney",
    "cookies and brownies",
    "baby shower cupcakes",
    "homemade cakes Sydney",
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
    title: `${siteName} | Homemade Cupcakes & Custom Cakes — Northern Beaches Sydney`,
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
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Bakery",
  name: siteName,
  description: siteDescription,
  url: siteUrl,
  email: "hello@itszodelicious.com.au",
  telephone: "+61451997323",
  image: `${siteUrl}/images/hero/hero-cupcake-box.jpg`,
  priceRange: "$$",
  servesCuisine: "Desserts",
  areaServed: {
    "@type": "Place",
    name: "Northern Beaches, Sydney, NSW, Australia",
  },
  address: {
    "@type": "PostalAddress",
    addressRegion: "NSW",
    addressLocality: "Northern Beaches",
    addressCountry: "AU",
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
