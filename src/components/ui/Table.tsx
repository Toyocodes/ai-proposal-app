import type { ReactNode } from "react";

const border = "border-b border-line";

type TableProps = { columns: string[]; children: ReactNode; label: string };

/** A table that scrolls sideways inside its card on narrow screens. */
export function Table({ columns, children, label }: TableProps) {
  return (
    <div className="overflow-x-auto border-t border-line">
      <table aria-label={label} className="w-full min-w-[720px] border-separate border-spacing-0 text-left text-[15px]">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className={`${border} px-5 py-3 text-[13px] font-semibold text-muted`}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

const cell = `${border} px-5 py-3.5 align-middle group-last:border-b-0`;

/** One row. The first cell is its heading, for screen readers. */
export function Row({ heading, children }: { heading: ReactNode; children: ReactNode }) {
  return (
    <tr className="group">
      <th scope="row" className={`${cell} font-normal`}>
        {heading}
      </th>
      {children}
    </tr>
  );
}

export function Cell({ muted, children }: { muted?: boolean; children: ReactNode }) {
  return <td className={`${cell} ${muted ? "whitespace-nowrap text-muted" : ""}`}>{children}</td>;
}
