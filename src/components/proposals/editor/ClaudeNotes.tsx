import { Card } from "@/components/ui/Card";

export function ClaudeNotes({ notes }: { notes: string[] }) {
  if (notes.length === 0) return null;
  return (
    <Card title="Notes from Claude" description="For you only. The client never sees these.">
      <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-normal">
        {notes.map((note) => (
          <li key={note} className="wrap-anywhere">
            {note}
          </li>
        ))}
      </ul>
    </Card>
  );
}
