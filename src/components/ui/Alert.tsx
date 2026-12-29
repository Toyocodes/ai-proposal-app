import type { ReactNode } from "react";
import { tones, type Tone } from "./tones";

type AlertProps = { tone: Tone; children: ReactNode };

export function Alert({ tone, children }: AlertProps) {
  return (
    <div
      role={tone === "bad" ? "alert" : "status"}
      className={`rounded-xl px-4 py-3 text-[15px] leading-normal font-semibold wrap-anywhere ${tones[tone]}`}
    >
      {children}
    </div>
  );
}
