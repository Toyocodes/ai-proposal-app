/** One paragraph. A link shows as words in the email and as the full address in its plain version. */
export type EmailLine = string | { before: string; link: string; url: string };

/** An email before it is sent. The preview on screen draws the same lines, so it is always exact. */
export type EmailContent = { subject: string; lines: EmailLine[] };

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const breaks = (text: string) => escape(text).replace(/\n/g, "<br>");

const PARAGRAPH = "margin:0 0 16px;font:16px/1.6 Arial,Helvetica,sans-serif;color:#10241B";

export function toText({ lines }: EmailContent): string {
  return lines.map((line) => (typeof line === "string" ? line : `${line.before} ${line.url}`)).join("\n\n");
}

export function toHtml({ lines }: EmailContent): string {
  const paragraphs = lines.map((line) => {
    const inner =
      typeof line === "string"
        ? breaks(line)
        : `${breaks(line.before)} <a href="${escape(line.url)}" style="color:#0B5D3F;font-weight:bold">${escape(line.link)}</a>`;
    return `<p style="${PARAGRAPH}">${inner}</p>`;
  });
  return `<div style="max-width:600px;padding:8px">${paragraphs.join("")}</div>`;
}
