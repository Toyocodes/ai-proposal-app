type LogoProps = {
  name?: string;
  /** "lime" for the dark sidebar, "bright" for the lime login and client headers. */
  tone?: "lime" | "bright";
};

const tones = {
  lime: "bg-lime text-lime-ink",
  bright: "bg-lime-ink text-lime in-data-[theme=dark]:bg-lime in-data-[theme=dark]:text-lime-ink",
};

export function Logo({ name = "Koya Proposals", tone = "lime" }: LogoProps) {
  return (
    <span className="flex items-center gap-[11px] font-heading text-[19px] font-bold">
      <span className={`flex size-[38px] flex-none items-center justify-center rounded-xl ${tones[tone]}`}>
        <svg
          width="22"
          height="22"
          viewBox="0 0 22 22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 3v16M17 4 7.5 11.5M10 10c4 0 2 7 7.5 8" />
        </svg>
      </span>
      <span>{name}</span>
    </span>
  );
}
