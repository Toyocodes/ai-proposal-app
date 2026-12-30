import "server-only";
import { StyleSheet, Text, View } from "@react-pdf/renderer";
import { fillText } from "@/lib/proposals/placeholders";
import { splitBody } from "@/lib/proposals/splitBody";
import type { ProposalDetails } from "@/types/proposal";
import { HEADING_FONT } from "./fonts";
import { PdfText } from "./PdfText";

// All spacing sits above a piece. With space below, the PDF library moves a paragraph that only just
// fits to the next page and leaves its heading behind.
const styles = StyleSheet.create({
  heading: { fontFamily: HEADING_FONT, fontWeight: 700, fontSize: 15, lineHeight: 1.3, marginTop: 21 },
  first: { marginTop: 5 },
  paragraph: { marginTop: 7 },
  item: { flexDirection: "row", gap: 9, marginTop: 5 },
  number: { width: 18, height: 18, borderRadius: 5, paddingTop: 2, backgroundColor: "#F1F5EC", fontSize: 9.5, fontWeight: 700, lineHeight: 1.4, textAlign: "center" },
  itemText: { flex: 1 },
});

/** About 10 lines. Anything longer may run over two pages, so it never leaves a big empty space. */
const KEEP_WHOLE = 900;

/** One paragraph or one numbered item: the pieces a page break can fall between. */
type Piece = { text: string; number?: number };

function toPieces(body: string, details: ProposalDetails): Piece[] {
  return splitBody(body).flatMap((block): Piece[] =>
    block.kind === "list"
      ? block.items.map((item, index) => ({ text: fillText(item, details), number: index + 1 }))
      : [{ text: fillText(block.text, details) }],
  );
}

function PdfPiece({ piece: { text, number }, isFirst }: { piece: Piece; isFirst?: boolean }) {
  if (number === undefined) return <PdfText style={isFirst ? styles.first : styles.paragraph}>{text}</PdfText>;
  return (
    <View wrap={text.length > KEEP_WHOLE} style={styles.item}>
      <Text style={styles.number}>{number}</Text>
      <PdfText style={styles.itemText}>{text}</PdfText>
    </View>
  );
}

/** One section of the proposal. It uses the same text rules as the screen, so they always match. */
export function PdfSection({ title, body, details }: { title: string; body: string; details: ProposalDetails }) {
  const [first, ...rest] = toPieces(body, details);
  const isLong = first.text.length > KEEP_WHOLE;
  const start = (
    <>
      {/* minPresenceAhead only works between neighbours on the page itself, so there is no box around a long start. */}
      <Text style={styles.heading} minPresenceAhead={isLong ? 60 : undefined}>
        {title}
      </Text>
      <PdfPiece piece={first} isFirst />
    </>
  );
  return (
    <>
      {/* A heading always sits on the same page as the start of its text. */}
      {isLong ? start : <View wrap={false}>{start}</View>}
      {rest.map((piece, index) => (
        <PdfPiece key={index} piece={piece} />
      ))}
    </>
  );
}
