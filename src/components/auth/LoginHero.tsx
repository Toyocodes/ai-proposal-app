import { Logo } from "@/components/ui/Logo";
import { LoginArt } from "./LoginArt";

export function LoginHero() {
  return (
    <section className="box-border flex min-w-0 flex-[1_1_460px] flex-col justify-between gap-8 bg-hero px-[clamp(24px,4vw,56px)] py-10 text-bright-ink">
      <Logo tone="bright" />
      <LoginArt />
      <div className="flex flex-col gap-3.5">
        <p className="max-w-[520px] font-heading text-[clamp(34px,4.2vw,54px)] leading-[1.02] font-bold tracking-[-0.035em] text-balance">
          Messy call notes in. Clear proposals out.
        </p>
        <p className="max-w-[460px] text-base leading-normal text-bright-muted">
          Claude writes the draft and flags what&apos;s missing. A manager approves it before the client sees anything.
        </p>
      </div>
    </section>
  );
}
