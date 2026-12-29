const paths = {
  arrowRight: "M3 8h10M9 4l4 4-4 4",
  arrowLeft: "M13 8H3M7 4 3 8l4 4",
  plus: "M8 3v10M3 8h10",
  check: "M3 8.5l3.2 3.2L13 5",
  pencil: "M3 13l.8-3.2L10.6 3 13 5.4 6.2 12.2z",
  refresh: "M13 8a5 5 0 1 1-1.6-3.7M13 2.5v3h-3",
  download: "M8 2v8M4.5 6.5 8 10l3.5-3.5M3 13.5h10",
  send: "M14 2 7.2 8.8M14 2l-4.3 12-2.5-5.2L2 6.3z",
  clock: "M8 4.5V8l2.3 1.5M8 1.8a6.2 6.2 0 1 0 0 12.4A6.2 6.2 0 0 0 8 1.8",
  document: "M4 2h5l3 3v9H4zM9 2v3h3",
  inbox: "M2 9l2-6h8l2 6v4H2zM2 9h3.5l1 2h3l1-2H14",
  people:
    "M6 7.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8M1.8 13.2c.3-2.4 2-3.7 4.2-3.7s3.9 1.3 4.2 3.7M10.6 2.9a2.2 2.2 0 0 1 0 4.2M12 9.8c1.3.5 2.1 1.7 2.3 3.4",
  logout: "M6.5 2.5H3v11h3.5M7 8h7M11 5l3 3-3 3",
  sun: "M8 5.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6M8 1.2v1.2M8 13.6v1.2M1.2 8h1.2M13.6 8h1.2M3.2 3.2l.8.8M12 12l.8.8M3.2 12.8l.8-.8M12 4l.8-.8",
  moon: "M13.3 9.6A5.7 5.7 0 0 1 6.4 2.7a5.7 5.7 0 1 0 6.9 6.9z",
} as const;

export type IconName = keyof typeof paths;

type IconProps = { name: IconName; size?: number; strokeWidth?: number };

export function Icon({ name, size = 16, strokeWidth = 1.7 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="flex-none"
    >
      <path d={paths[name]} />
    </svg>
  );
}
