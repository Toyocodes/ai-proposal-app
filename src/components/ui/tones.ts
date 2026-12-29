/** Status colours shared by pills and alerts. */
export const tones = {
  neutral: "bg-neutral-bg text-neutral",
  warn: "bg-warn-bg text-warn",
  info: "bg-info-bg text-info",
  ok: "bg-ok-bg text-ok",
  bad: "bg-bad-bg text-bad",
} as const;

export type Tone = keyof typeof tones;
