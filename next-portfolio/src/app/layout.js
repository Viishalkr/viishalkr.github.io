import "./globals.css";
import { DM_Sans, DM_Mono } from "next/font/google";
import SmoothScroll from "../components/SmoothScroll";
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION } from "../lib/site";

const dm = DM_Sans({ subsets: ["latin"], variable: "--font-dm" });
const dmMono = DM_Mono({ subsets: ["latin"], weight: "400", variable: "--font-dm-mono" });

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
  themeColor: "#ffffff",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${dm.variable} ${dmMono.variable}`}>
      <body className="bg-bg text-fg font-sans">
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
