import "./globals.css";
import { Schibsted_Grotesk } from "next/font/google";
import SmoothScroll from "../components/SmoothScroll";
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION } from "../lib/site";

const grotesk = Schibsted_Grotesk({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-grotesk" });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport = {
  themeColor: "#151413",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={grotesk.variable}>
      <body className="bg-bg text-fg font-sans">
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
