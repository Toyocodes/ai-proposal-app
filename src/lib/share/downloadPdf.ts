import "server-only";
import { RouteError } from "@/lib/api/RouteError";
import { technicalDetail } from "@/lib/errors/explainFailure";
import { pdfFileName } from "@/lib/pdf/pdfFileName";
import { pdfResponse } from "@/lib/pdf/pdfResponse";
import { renderProposalPdf } from "@/lib/pdf/renderProposalPdf";
import { callDatabase } from "@/lib/supabase/callDatabase";
import { simulateFailure } from "@/lib/errors/simulateFailure";
import type { SharedProposal } from "@/types/shared";

export const PDF_FAILED = "pdf_failed";

type Options = {
  proposalId: string;
  proposal: SharedProposal;
  /** Who asked, or null for a client using their link. */
  actorId: string | null;
  /** What the salesperson reads in the activity log and on the status card. */
  problem: string;
};

/** Builds the PDF. If that fails, it is logged and put on the salesperson's status card. */
export async function buildPdf({ proposalId, proposal, actorId, problem }: Options): Promise<Buffer> {
  let pdf: Buffer;
  try {
    simulateFailure("pdf");
    pdf = await renderProposalPdf(proposal);
  } catch (error) {
    const detail = technicalDetail(error);
    console.error(`[pdf] ${proposalId} failed: ${detail}`);
    await callDatabase("report_problem", {
      p_actor: actorId,
      p_proposal: proposalId,
      p_code: PDF_FAILED,
      p_message: problem,
      p_detail: detail,
    }).catch((cause) => console.error(`[pdf] the failure for ${proposalId} couldn't be logged`, cause));
    throw new RouteError(500, PDF_FAILED, problem, true, detail);
  }
  // It works again, so the card can go. This isn't worth failing a good PDF for.
  await callDatabase("clear_problem", { p_proposal: proposalId, p_code: PDF_FAILED }).catch((cause) =>
    console.error(`[pdf] the old problem for ${proposalId} couldn't be cleared`, cause),
  );
  return pdf;
}

export async function downloadPdf(options: Options): Promise<Response> {
  return pdfResponse(await buildPdf(options), pdfFileName(options.proposal.snapshot.details.company_name));
}
