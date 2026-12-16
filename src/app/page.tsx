import type { Metadata } from "next";
import LandingPage from "@/components/marketing/LandingPage";
import { SITE_URL, WINDOWS_DOWNLOAD_URL } from "@/lib/site";

const title = "Shadow — Private AI Overlay for Windows";
const description =
  "Get AI answers and meeting notes on your Windows desktop while keeping the overlay out of screen shares in Zoom, Teams and Google Meet.";
const image = {
  url: `${SITE_URL}/shadow-share.png`,
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Shadow — Your private AI overlay for Windows.",
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    siteName: "Shadow",
    url: SITE_URL,
    title,
    description,
    images: [image],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: image.url, alt: image.alt }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { "max-image-preview": "large" },
  },
};

const software = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Shadow",
  url: SITE_URL,
  description,
  image: image.url,
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Windows 10 or 11 (64-bit)",
  downloadUrl: `${SITE_URL}${WINDOWS_DOWNLOAD_URL}`,
  offers: {
    "@type": "Offer",
    price: 0,
    priceCurrency: "USD",
    description: "Free during beta",
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(software).replace(/</g, "\\u003c"),
        }}
      />
      <LandingPage />
    </>
  );
}
