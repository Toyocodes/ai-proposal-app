import { apiRoute } from "@/lib/api/apiRoute";
import { RouteError } from "@/lib/api/RouteError";
import { downloadPdf } from "@/lib/share/downloadPdf";
import { loadSharedProposal } from "@/lib/share/loadSharedProposal";

export const maxDuration = 60;

/** The client's Download PDF. Anyone with a working link may call it, so it never gives technical details. */
export const GET = apiRoute(
  { doing: "create the PDF", reassurance: "Please try again in a moment.", isPublic: true },
  async (_request, { params }: RouteContext<"/api/public/[token]/pdf">) => {
    const shared = await loadSharedProposal((await params).token);
    if (!shared) {
      throw new RouteError(404, "link_not_working", "This link isn't working any more. Please ask your contact at Koya Talent for a new one.");
    }
    const { proposalId, ...proposal } = shared;
    try {
      return await downloadPdf({
        proposalId,
        proposal,
        actorId: null,
        problem: "Your client couldn't download the PDF because of a fault in the app. Download it here and send it to them.",
      });
    } catch (error) {
      if (!(error instanceof RouteError)) throw error;
      const message = "We couldn't create the PDF because of a fault on our side. We've told your contact at Koya Talent. You can still read the proposal on this page.";
      throw new RouteError(500, error.code, message, true);
    }
  },
);
