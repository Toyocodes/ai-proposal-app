import "server-only";
import path from "node:path";
import { Font } from "@react-pdf/renderer";

const fontFile = (name: string) => path.join(process.cwd(), "src/lib/pdf/fonts", name);

/** Figtree has no ₦ sign or letters such as ọ and ṣ, so Noto Sans fills in for them. */
export const BODY_FONT = ["Figtree", "Noto Sans"];
export const HEADING_FONT = ["Bricolage", "Noto Sans"];

let registered = false;

export function registerFonts() {
  if (registered) return;
  Font.register({
    family: "Figtree",
    fonts: [
      { src: fontFile("Figtree-Regular.ttf"), fontWeight: 400 },
      { src: fontFile("Figtree-SemiBold.ttf"), fontWeight: 600 },
      { src: fontFile("Figtree-Bold.ttf"), fontWeight: 700 },
    ],
  });
  Font.register({
    family: "Bricolage",
    fonts: [{ src: fontFile("BricolageGrotesque-Bold.ttf"), fontWeight: 700 }],
  });
  Font.register({
    family: "Noto Sans",
    fonts: [
      { src: fontFile("NotoSans-Regular.ttf"), fontWeight: 400 },
      { src: fontFile("NotoSans-SemiBold.ttf"), fontWeight: 600 },
      { src: fontFile("NotoSans-Bold.ttf"), fontWeight: 700 },
    ],
  });
  // Don't split words with hyphens at line ends.
  Font.registerHyphenationCallback((word) => [word]);
  registered = true;
}
