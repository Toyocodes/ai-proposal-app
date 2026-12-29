export type BodyBlock = { kind: "paragraph"; text: string } | { kind: "list"; items: string[] };

const LIST_ITEM = /^\s*\d+[.)]\s+/;

/** Turns section text into paragraphs and numbered lists. The page and the PDF both use this. */
export function splitBody(body: string): BodyBlock[] {
  const blocks: BodyBlock[] = [];
  let newParagraph = true;

  for (const line of body.split("\n")) {
    const last = blocks.at(-1);
    if (!line.trim()) {
      newParagraph = true;
    } else if (LIST_ITEM.test(line)) {
      const item = line.replace(LIST_ITEM, "").trim();
      if (last?.kind === "list") last.items.push(item);
      else blocks.push({ kind: "list", items: [item] });
      newParagraph = true;
    } else if (last?.kind === "paragraph" && !newParagraph) {
      last.text += `\n${line.trim()}`;
    } else {
      blocks.push({ kind: "paragraph", text: line.trim() });
      newParagraph = false;
    }
  }
  return blocks;
}
