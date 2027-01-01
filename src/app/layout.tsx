import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { getSiteContent } from "@/lib/server/content";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { brand } = (await getSiteContent()).settings;
  const title = brand.tagline ? `${brand.name} - ${brand.tagline}` : brand.name;
  return {
    title,
    description: brand.description,
    openGraph: { title, description: brand.description, type: "website" },
  };
}

export const viewport: Viewport = {
  themeColor: "#0a0819",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <body>{children}</body>
    </html>
  );
}
