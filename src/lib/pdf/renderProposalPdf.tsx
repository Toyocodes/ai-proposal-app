import "server-only";
import { renderToBuffer } from "@react-pdf/renderer";
import { findGaps } from "@/lib/proposals/findGaps";
import type { SharedProposal } from "@/types/shared";
import { registerFonts } from "./fonts";
import { ProposalDocument } from "./ProposalDocument";

/** Builds the PDF from the approved copy. It refuses to print a proposal with anything missing. */
export async function renderProposalPdf(proposal: SharedProposal): Promise<Buffer> {
  const gaps = findGaps(proposal.snapshot.details);
  if (gaps.length > 0) throw new Error(`The approved copy has gaps: ${gaps.map(({ field }) => field).join(", ")}`);
  registerFonts();
  return renderToBuffer(<ProposalDocument {...proposal} />);
}
