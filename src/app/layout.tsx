import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { Providers } from "@/components/ui/Providers";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: "700",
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
      className={`${figtree.variable} ${bricolage.variable}`}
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
