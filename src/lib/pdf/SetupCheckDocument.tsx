import "server-only";
import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { BODY_FONT, HEADING_FONT } from "./fonts";

const styles = StyleSheet.create({
  page: { padding: 48, fontFamily: BODY_FONT, fontSize: 12, color: "#10241B", lineHeight: 1.5 },
  banner: { backgroundColor: "#C9F26B", borderRadius: 12, padding: 24, marginBottom: 24 },
  title: { fontFamily: HEADING_FONT, fontWeight: 700, fontSize: 26, lineHeight: 1.2 },
  bold: { fontWeight: 700 },
  line: { marginBottom: 8 },
});

/** Temporary (Phase 1): proves the fonts and currency signs work on Vercel. */
export function SetupCheckDocument() {
  return (
    <Document title="Koya Proposals setup check">
      <Page size="A4" style={styles.page}>
        <View style={styles.banner}>
          <Text style={styles.title}>PDF creation works: ₦5,000, Ṣọlá</Text>
        </View>
        <Text style={styles.line}>This line uses Figtree, the same font as the app.</Text>
        <Text style={[styles.line, styles.bold]}>This line should be bold: ₦12,000.</Text>
        <Text style={styles.line}>Currency signs: ₦5,000 €5,000 £5,000 $5,000</Text>
        <Text style={styles.line}>Accents and quotes: Adébáyọ̀, José, “quoted”, it’s</Text>
      </Page>
    </Document>
  );
}
