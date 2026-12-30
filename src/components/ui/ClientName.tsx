import Link from "next/link";

const TILES = ["bg-[#ffc84a]", "bg-[#8cc8ff]", "bg-[#7fdca4]", "bg-[#ff9a80]", "bg-[#cdb8ff]"];

/** The same company always gets the same colour. */
function tileFor(name: string) {
  let sum = 0;
  for (const letter of name) sum = (sum * 31 + letter.codePointAt(0)!) % 9973;
  return TILES[sum % TILES.length];
}

/** A company with its coloured letter, and the client's name underneath. */
export function ClientName({ company, client, href }: { company: string; client: string; href: string }) {
  return (
    <div className="flex items-center gap-[13px]">
      <span
        aria-hidden="true"
        className={`flex size-[42px] flex-none items-center justify-center rounded-xl font-heading text-[17px] font-bold text-lime-ink ${tileFor(company)}`}
      >
        {[...company.trim()][0]?.toUpperCase()}
      </span>
      <div className="min-w-0 wrap-anywhere">
        <Link href={href} className="font-semibold text-ink no-underline hover:underline">
          {company}
        </Link>
        <div className="text-[13px] text-muted">{client}</div>
      </div>
    </div>
  );
}
