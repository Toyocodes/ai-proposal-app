const SCRIBBLE =
  "M62 128c22-34 48-26 38 4s-34 24-18-4 52-30 46 0-32 26-14-4 50-30 46 0-28 24-12-2M76 192c18-30 44-24 36 2s-30 20-14-6 48-26 42 2-30 22-12-6 46-28 44 0c-2 28 40 6 62-34 22-40 50-68 104-74";

/** Drawing from the design: scribbled notes becoming a neat proposal. */
export function LoginArt() {
  return (
    <svg
      viewBox="0 0 600 330"
      role="img"
      aria-label="Scribbled call notes turning into a neat, approved proposal"
      className="block h-auto w-full max-w-[600px]"
    >
      <circle cx="150" cy="170" r="150" fill="var(--art-circle)" />
      <rect x="40" y="70" width="200" height="220" rx="16" fill="var(--art-notes)" transform="rotate(-9 140 180)" />
      <g transform="rotate(5 420 165)">
        <rect x="300" y="20" width="230" height="286" rx="18" fill="var(--art-paper)" />
        <g fill="var(--art-text)">
          <rect x="328" y="100" width="172" height="9" rx="4.5" />
          <rect x="328" y="122" width="150" height="9" rx="4.5" />
          <rect x="328" y="144" width="164" height="9" rx="4.5" />
          <rect x="328" y="224" width="120" height="9" rx="4.5" />
          <rect x="328" y="246" width="80" height="9" rx="4.5" />
        </g>
        <rect x="328" y="176" width="96" height="26" rx="8" fill="#ffc84a" />
      </g>
      <circle cx="508" cy="262" r="46" fill="#ff7a59" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={SCRIBBLE} stroke="var(--art-scribble)" strokeWidth="7" />
        <path d="M340 73 L 470 84" stroke="#10241b" strokeWidth="9" />
        <path d="M487 263l15 15 28-31" stroke="#10241b" strokeWidth="8" />
      </g>
    </svg>
  );
}
