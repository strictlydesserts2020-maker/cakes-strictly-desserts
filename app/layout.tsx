import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./enhancements.css";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import MetaPixel from "@/components/MetaPixel";
import { jsonLdHtml } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.strictlydesserts.in"),
  title: "Strictly Desserts — Luxury Custom Cakes in Anna Nagar, Chennai",
  description:
    "Handcrafted birthday, wedding, bento & customised cakes baked fresh in Anna Nagar, Chennai. Order online or on WhatsApp from Strictly Desserts.",
  applicationName: "Strictly Desserts",
  authors: [{ name: "Strictly Desserts" }],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  formatDetection: { telephone: true, address: true, email: false },
  alternates: {
    canonical: "https://www.strictlydesserts.in",
  },
  openGraph: {
    title: "Strictly Desserts — Luxury Custom Cakes in Anna Nagar, Chennai",
    description:
      "Handcrafted birthday, wedding, bento & customised cakes baked fresh in Anna Nagar, Chennai. Order online or on WhatsApp.",
    url: "https://www.strictlydesserts.in",
    siteName: "Strictly Desserts",
    type: "website",
    locale: "en_IN",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Strictly Desserts — Luxury Custom Cakes in Chennai" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Strictly Desserts — Luxury Custom Cakes in Anna Nagar, Chennai",
    description: "Handcrafted birthday, wedding, bento & customised cakes baked fresh in Anna Nagar, Chennai.",
    images: ["/opengraph-image"],
  },
};

export const viewport: Viewport = {
  themeColor: "#C2748A",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Bakery",
  name: "Strictly Desserts",
  "@id": "https://www.strictlydesserts.in/#bakery",
  url: "https://www.strictlydesserts.in",
  logo: "https://www.strictlydesserts.in/icon",
  telephone: "+91-90030-82979",
  image: "https://www.strictlydesserts.in/opengraph-image",
  description: "Handcrafted birthday, wedding, bento & customised cakes in Anna Nagar, Chennai.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "D16, 8th Street, Second Avenue, W Ext Rd, Anna Nagar East",
    addressLocality: "Chennai",
    addressRegion: "Tamil Nadu",
    postalCode: "600102",
    addressCountry: "IN",
  },
  geo: { "@type": "GeoCoordinates", latitude: "13.0856", longitude: "80.2128" },
  servesCuisine: ["Bakery", "Desserts", "Custom Cakes"],
  priceRange: "₹₹",
  openingHoursSpecification: [{
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],
    opens: "09:00",
    closes: "21:00",
  }],
  hasMap: "https://maps.google.com/?q=D16,8th+Street,Second+Avenue,W+Ext+Rd,Annanagar+East,Chennai+600102",
  areaServed: { "@type": "City", name: "Chennai" },
  sameAs: ["https://www.instagram.com/strictly_desserts/"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Lato:wght@300;400;700&display=swap" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      </head>
      <body>
        {children}
        <GoogleAnalytics />
        <MetaPixel />
      </body>
    </html>
  );
}
