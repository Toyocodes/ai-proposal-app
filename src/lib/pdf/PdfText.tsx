import "server-only";
import { Text, type TextProps } from "@react-pdf/renderer";
import { needsBackupFont } from "./coverage";

const DOT_BELOW = "\u0323";
const TWO_MARKS = /\p{Lu}[\u0300-\u0322\u0324-\u036f]+/gu;

/**
 * The PDF library loses the height of a second accent, so "Ọ̀" would print with its accent inside
 * the letter. Written as "Ò" with a separate dot below, the same letter prints correctly.
 */
function splitDotBelow(word: string): string[] {
  const reordered = word.normalize("NFC").replace(TWO_MARKS, (letter) => {
    const parts = letter.normalize("NFD");
    return parts.includes(DOT_BELOW) ? parts.replace(DOT_BELOW, "").normalize("NFC") + DOT_BELOW : letter;
  });
  return reordered.split(/(?<=\p{Lu}\p{M}*)(\u0323)/u);
}

/** Text in the app's font. Words with letters it doesn't have are printed whole in the backup font. */
export function PdfText({ children, style }: Pick<TextProps, "style"> & { children: string }) {
  return (
    <Text style={style}>
      {children.split(/(\s+)/).map((word, index) =>
        needsBackupFont(word.normalize("NFC")) ? (
          <Text key={index} style={{ fontFamily: ["Noto Sans", "Figtree"] }}>
            {splitDotBelow(word).map((part, position) =>
              // The tiny difference in opacity keeps the library from joining the dot back on.
              part === DOT_BELOW ? <Text key={position} style={{ opacity: 0.999 }}>{part}</Text> : part,
            )}
          </Text>
        ) : (
          word
        ),
      )}
    </Text>
  );
}
