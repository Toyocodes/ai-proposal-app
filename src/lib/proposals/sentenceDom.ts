/** How the sentence editor turns text into page elements and back. "[price]" becomes a chip. */
export type Chip = { token: string; label: string; isEmpty: boolean };

/** An invisible character, so the cursor can sit beside a chip at the very start or end. */
const EDGE = "\u200b";
const CHIP = "rounded-[7px] px-[9px] py-[3px] font-semibold select-none cursor-default";
const chipStyle = (isEmpty: boolean) => `${CHIP} ${isEmpty ? "bg-warn-bg text-warn" : "bg-ok-bg text-ok"}`;

function drawChip({ token, label, isEmpty }: Chip) {
  const chip = document.createElement("span");
  chip.contentEditable = "false";
  chip.dataset.token = token;
  chip.className = chipStyle(isEmpty);
  chip.textContent = label;
  return chip;
}

export function drawSentence(root: HTMLElement, text: string, chips: Chip[]) {
  const parts = text.split(/(\[[a-z ]+\])/).filter(Boolean);
  const nodes = parts.map((part) => {
    const chip = chips.find(({ token }) => token === part);
    return chip ? drawChip(chip) : document.createTextNode(part);
  });
  root.replaceChildren(EDGE, ...nodes, EDGE);
}

export function labelChips(root: HTMLElement, chips: Chip[]) {
  for (const element of root.querySelectorAll<HTMLElement>("[data-token]")) {
    const chip = chips.find(({ token }) => token === element.dataset.token);
    if (!chip || element.textContent === chip.label) continue;
    element.textContent = chip.label;
    element.className = chipStyle(chip.isEmpty);
  }
}

/** The text, with each chip written as its token. */
export function readSentence(root: Node): string {
  let text = "";
  for (const node of root.childNodes) {
    if (node instanceof Text) text += node.data;
    else if (node instanceof HTMLBRElement) text += "\n";
    else if (node instanceof HTMLElement && node.dataset.token) text += node.dataset.token;
    else {
      // Some browsers wrap each new line in its own block.
      const isNewLine = node instanceof HTMLDivElement || node instanceof HTMLParagraphElement;
      text += (isNewLine && text ? "\n" : "") + readSentence(node);
    }
  }
  return text.replaceAll(EDGE, "");
}

export function caretAt(root: HTMLElement): number {
  const selection = window.getSelection();
  if (!selection?.rangeCount || !root.contains(selection.anchorNode)) return 0;
  const range = document.createRange();
  range.setStart(root, 0);
  range.setEnd(selection.getRangeAt(0).endContainer, selection.getRangeAt(0).endOffset);
  return readSentence(range.cloneContents()).length;
}

export function placeCaret(root: HTMLElement, offset: number) {
  let left = offset;
  for (const node of root.childNodes) {
    const length = node instanceof Text ? node.data.replaceAll(EDGE, "").length : (node as HTMLElement).dataset.token?.length ?? 0;
    if (node instanceof Text && left <= length) {
      return window.getSelection()?.collapse(node, node.data === EDGE ? 1 : left);
    }
    left = Math.max(0, left - length);
  }
  window.getSelection()?.collapse(root, root.childNodes.length);
}
