import "server-only";
import { StyleSheet, Text, View } from "@react-pdf/renderer";
import { fillText } from "@/lib/proposals/placeholders";
import { splitBody } from "@/lib/proposals/splitBody";
import type { ProposalDetails } from "@/types/proposal";
import { HEADING_FONT } from "./fonts";
import { PdfText } from "./PdfText";

const styles = StyleSheet.create({
  section: { paddingTop: 14 },
  heading: { fontFamily: HEADING_FONT, fontWeight: 700, fontSize: 15, lineHeight: 1.3, marginBottom: 5 },
  paragraph: { marginBottom: 7 },
  item: { flexDirection: "row", gap: 9, marginBottom: 5 },
  number: { width: 18, height: 18, borderRadius: 5, paddingTop: 2, backgroundColor: "#F1F5EC", fontSize: 9.5, fontWeight: 700, lineHeight: 1.4, textAlign: "center" },
  itemText: { flex: 1 },
});

/** One section of the proposal. It uses the same text rules as the screen, so they always match. */
export function PdfSection({ title, body, details }: { title: string; body: string; details: ProposalDetails }) {
  return (
    <View style={styles.section}>
      {/* A heading never sits alone at the bottom of a page. */}
      <Text style={styles.heading} minPresenceAhead={40}>
        {title}
      </Text>
      {splitBody(body).map((block, index) =>
        block.kind === "list" ? (
          <View key={index} style={styles.paragraph}>
            {block.items.map((item, position) => (
              <View key={position} style={styles.item}>
                <Text style={styles.number}>{position + 1}</Text>
                <PdfText style={styles.itemText}>{fillText(item, details)}</PdfText>
              </View>
            ))}
          </View>
        ) : (
          <PdfText key={index} style={styles.paragraph}>
            {fillText(block.text, details)}
          </PdfText>
        ),
      )}
    </View>
  );
}
