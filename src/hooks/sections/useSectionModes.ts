"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { VALUE_BOXES, type BoxSection } from "@/lib/proposals/sentence";
import type { SectionKey } from "@/types/proposal";

export type SectionMode = "read" | "edit" | "regenerate";

/** Which sections are open for editing. They share this, so one section can open another's box. */
export function useSectionModes() {
  const [modes, setModes] = useState<Partial<Record<SectionKey, SectionMode>>>({});
  const setMode = (key: SectionKey, mode: SectionMode) => setModes((now) => ({ ...now, [key]: mode }));

  return {
    modeOf: (key: SectionKey) => modes[key] ?? "read",
    setMode,
    /** Opens Pricing or Timeline with the cursor in its box. */
    openBox: (key: BoxSection) => {
      flushSync(() => setMode(key, "edit"));
      const box = document.getElementById(`edit-${VALUE_BOXES[key].field}`);
      box?.scrollIntoView({ block: "center" });
      box?.focus({ preventScroll: true });
    },
  };
}
