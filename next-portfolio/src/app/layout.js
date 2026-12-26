import "./globals.css";
import { Geist } from "next/font/google";
import SmoothScroll from "../components/SmoothScroll";
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION } from "../lib/site";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "./",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport = {
  themeColor: "#080706",
};

// The page is dark unless the visitor chose light. Runs before anything is
// drawn, so a light page never flashes black. The Studio keeps its own look.
const LIGHT = `try{if(localStorage.theme==="light"||location.pathname.startsWith("/studio")){document.documentElement.classList.remove("dark");document.querySelector('meta[name="theme-color"]')?.setAttribute("content","#fbfaf8")}}catch{}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`dark ${geist.variable}`} suppressHydrationWarning>
      <body className="bg-bg text-fg font-sans">
        <script dangerouslySetInnerHTML={{ __html: LIGHT }} />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
