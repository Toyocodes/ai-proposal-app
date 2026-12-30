import "server-only";
import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { formatDay, formatLagosDay } from "@/lib/format/dates";
import { SECTION_TITLES } from "@/lib/proposals/sectionTitles";
import type { SharedProposal } from "@/types/shared";
import { BODY_FONT, HEADING_FONT } from "./fonts";
import { PdfSection } from "./PdfSection";
import { PdfText } from "./PdfText";

const styles = StyleSheet.create({
  page: { paddingTop: 44, paddingBottom: 60, paddingHorizontal: 48, fontFamily: BODY_FONT, fontSize: 11, lineHeight: 1.55, color: "#10241B" },
  banner: { marginTop: -44, marginHorizontal: -48, paddingTop: 36, paddingBottom: 28, paddingHorizontal: 48, marginBottom: 12, backgroundColor: "#C9F26B" },
  brand: { fontFamily: HEADING_FONT, fontWeight: 700, fontSize: 13, marginBottom: 26 },
  title: { fontFamily: HEADING_FONT, fontWeight: 700, fontSize: 28, lineHeight: 1.15, marginBottom: 10 },
  muted: { color: "#2F4A1E" },
  facts: { flexDirection: "row", gap: 24, marginTop: 20, paddingTop: 14, borderTopWidth: 1.5, borderTopColor: "#10241B" },
  fact: { flex: 1 },
  value: { fontFamily: HEADING_FONT, fontWeight: 700, fontSize: 16, lineHeight: 1.25 },
  signOff: { marginTop: 14 },
  footer: { position: "absolute", bottom: 26, left: 48, right: 48, flexDirection: "row", justifyContent: "space-between", fontSize: 9, color: "#4A5C52" },
});

export function ProposalDocument({ snapshot, approvedAt }: SharedProposal) {
  const { details, sections, salesperson_name } = snapshot;
  return (
    <Document title={`Proposal for ${details.company_name}`} author="Koya Talent" language="en-GB">
      <Page size="A4" style={styles.page}>
        <View style={styles.banner}>
          <Text style={styles.brand}>Koya Talent</Text>
          <PdfText style={styles.title}>{`A proposal for ${details.company_name}`}</PdfText>
          <PdfText style={styles.muted}>{`For ${details.client_name}. Prepared by ${salesperson_name}.`}</PdfText>
          <Text style={styles.muted}>
            Date of call: {formatDay(details.date_of_call)}. Prepared: {formatLagosDay(approvedAt)}.
          </Text>
          <View style={styles.facts}>
            <View style={styles.fact}>
              <Text style={styles.muted}>Timeline</Text>
              <PdfText style={styles.value}>{details.proposed_timeline}</PdfText>
            </View>
            <View style={styles.fact}>
              <Text style={styles.muted}>Estimated cost</Text>
              <PdfText style={styles.value}>{details.estimated_pricing}</PdfText>
            </View>
          </View>
        </View>
        {sections.map(({ key, body }) => (
          <PdfSection key={key} title={SECTION_TITLES[key]} body={body} details={details} />
        ))}
        <View wrap={false} style={styles.signOff}>
          <Text>Warm regards,</Text>
          <PdfText>{salesperson_name}</PdfText>
          <Text>Koya Talent</Text>
        </View>
        <View fixed style={styles.footer}>
          <PdfText>{`Proposal for ${details.company_name}`}</PdfText>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}
