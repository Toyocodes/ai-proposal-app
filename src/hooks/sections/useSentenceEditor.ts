"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { livesInBox, restoreTokens } from "@/lib/proposals/sentence";
import type { Placeholder } from "@/lib/proposals/placeholders";
import { caretAt, drawSentence, labelChips, placeCaret, readSentence, type Chip } from "@/lib/proposals/sentenceDom";

type Options = { text: string; chips: Chip[]; locked: Placeholder[]; onChange: (text: string) => void };

/**
 * Text you can type in, with details such as the price shown as locked chips. The browser handles
 * the typing. If an edit removes a locked chip, it goes straight back and a message says why.
 */
export function useSentenceEditor({ text, chips, locked, onChange }: Options) {
  const ref = useRef<HTMLDivElement>(null);
  const [notice, setNotice] = useState("");

  useLayoutEffect(() => {
    if (!ref.current) return;
    if (readSentence(ref.current) !== text || !ref.current.hasChildNodes()) drawSentence(ref.current, text, chips);
    else labelChips(ref.current, chips);
  }, [text, chips]);

  function handleInput() {
    const root = ref.current;
    if (!root) return;
    const typed = readSentence(root);
    if (typed === text) return;
    const removed = locked.filter(({ token }) => !typed.includes(token));
    if (removed.length === 0) {
      setNotice("");
      return onChange(typed);
    }
    const caret = caretAt(root);
    const tokens = removed.map(({ token }) => token);
    const restored = restoreTokens(text, typed, tokens);
    drawSentence(root, restored.text, chips);
    placeCaret(root, caret >= restored.at ? caret + restored.text.length - typed.length : caret);
    setNotice(livesInBox(removed[0]));
    onChange(restored.text);
  }

  return {
    ref,
    notice,
    onInput: (event: { nativeEvent: Event }) => {
      // Redrawing halfway through an accent or a phone suggestion would break it.
      if (!(event.nativeEvent as InputEvent).isComposing) handleInput();
    },
    onCompositionEnd: handleInput,
    onClick: (event: { target: EventTarget }) => {
      const token = (event.target as HTMLElement).closest<HTMLElement>("[data-token]")?.dataset.token;
      const chip = locked.find((placeholder) => placeholder.token === token);
      if (chip) setNotice(livesInBox(chip));
    },
  };
}
