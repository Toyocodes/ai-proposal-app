import "server-only";
import { renderToBuffer } from "@react-pdf/renderer";
import { registerFonts } from "./fonts";
import { SetupCheckDocument } from "./SetupCheckDocument";

export async function renderSetupCheckPdf(): Promise<Buffer> {
  registerFonts();
  return renderToBuffer(<SetupCheckDocument />);
}
