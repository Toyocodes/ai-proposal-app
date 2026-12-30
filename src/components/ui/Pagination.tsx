import type { Pages } from "@/hooks/shared/usePagination";
import { Button } from "./Button";

/** "11 to 20 of 34", with Previous and Next. Hidden when everything fits on one page. */
export function Pagination({ pages: { page, pages, first, last, total, goTo } }: { pages: Pages }) {
  if (pages === 1) return null;
  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3">
      <span role="status" className="text-sm text-muted">
        {first} to {last} of {total}
      </span>
      <div className="flex items-center gap-2">
        <Button variant="subtle" size="small" icon="arrowLeft" disabled={page === 1} onClick={() => goTo(page - 1)}>
          Previous
        </Button>
        <span className="text-sm font-semibold">
          Page {page} of {pages}
        </span>
        <Button variant="subtle" size="small" trailingIcon="arrowRight" disabled={page === pages} onClick={() => goTo(page + 1)}>
          Next
        </Button>
      </div>
    </nav>
  );
}
