import type { Metadata, Viewport } from "next";
import { Anek_Latin, Anybody, Climate_Crisis } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { personal } from "@/lib/data";
import "./globals.css";

const anek = Anek_Latin({ variable: "--font-anek", subsets: ["latin"], axes: ["wdth"] });
// The two projects with a face of their own keep it.
const anybody = Anybody({ variable: "--font-anybody", subsets: ["latin"], axes: ["wdth"], preload: false });
const climate = Climate_Crisis({ variable: "--font-climate", subsets: ["latin"], axes: ["YEAR"], preload: false });

const title = `${personal.name}, ${personal.role}`;
const description = "I build fraud models at Lloyds Technology Centre in Hyderabad, and things like a city map that stretches by travel time.";

export const metadata: Metadata = {
  metadataBase: new URL("https://suryatej.vercel.app"),
  title: { default: title, template: `%s | ${personal.name}` },
  description,
  authors: [{ name: personal.name }],
  openGraph: { title, description, type: "website", url: "/", images: [{ url: "/og.png", width: 1200, height: 630, alt: "Hyderabad stretched by travel time" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
};
export const viewport: Viewport = { themeColor: "#56bdb5" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${anek.variable} ${anybody.variable} ${climate.variable}`}>
      <body>
        <a className="skip" href="#work">Skip to the work</a>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
