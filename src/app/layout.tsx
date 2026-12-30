import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import localFont from "next/font/local";
import { Providers } from "@/components/ui/Providers";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: "700",
});

/**
 * The heading font puts the marks on letters like ọ̀ in the wrong place, so only those letters
 * come from Noto Sans. The browser downloads it only when a heading contains one.
 */
const accents = localFont({
  src: "../lib/pdf/fonts/NotoSans-Bold.ttf",
  variable: "--font-accents",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0300-036F, U+1E62-1E63, U+1EB8-1EB9, U+1ECC-1ECD" }],
});

export const metadata: Metadata = {
  title: "Koya Proposals",
  description: "Turn call notes into a clear, approved client proposal.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The theme script changes data-theme before React starts, so React must not object.
    <html
      lang="en"
      data-theme="light"
      className={`${figtree.variable} ${bricolage.variable} ${accents.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
