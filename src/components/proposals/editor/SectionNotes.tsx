import type { ClaudeNote } from "@/types/proposal";

/** What Claude said about this section, right under its text. It goes when the section changes. */
export function SectionNotes({ notes }: { notes: ClaudeNote[] }) {
  if (notes.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5 rounded-[14px] bg-info-bg p-4 text-info">
      <p className="text-sm font-semibold">Note from Claude, for you only</p>
      <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-normal">
        {notes.map(({ text }) => (
          <li key={text} className="wrap-anywhere">
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}
