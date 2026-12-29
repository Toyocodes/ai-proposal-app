import { errorResponse } from "@/lib/api/errorResponse";
import { renderSetupCheckPdf } from "@/lib/pdf/renderSetupCheckPdf";
import { requireSetupKey } from "@/lib/setup-check/requireSetupKey";

export const maxDuration = 60;

export async function POST(request: Request) {
  const refused = requireSetupKey(request);
  if (refused) return refused;

  try {
    const pdf = await renderSetupCheckPdf();
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="koya-setup-check.pdf"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[setup-check] test PDF failed", error);
    const detail = error instanceof Error ? error.message : String(error);
    return errorResponse(500, "pdf_failed", `The test PDF wasn't created. Reason: ${detail}`, true);
  }
}
