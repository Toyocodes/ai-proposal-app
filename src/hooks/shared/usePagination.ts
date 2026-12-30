"use client";

import { useState } from "react";

const PAGE_SIZE = 10;

/** Splits a list into pages of 10. Pass a new `resetKey`, such as the filter, to go back to page 1. */
export function usePagination<Row>(rows: Row[], resetKey = "") {
  const [position, setPosition] = useState({ resetKey, page: 1 });
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  // Rows can disappear, e.g. after a delete, so never stay on a page that no longer exists.
  const page = position.resetKey === resetKey ? Math.min(position.page, pages) : 1;
  const start = (page - 1) * PAGE_SIZE;

  return {
    visible: rows.slice(start, start + PAGE_SIZE),
    page,
    pages,
    first: start + 1,
    last: Math.min(start + PAGE_SIZE, rows.length),
    total: rows.length,
    goTo: (next: number) => setPosition({ resetKey, page: next }),
  };
}

export type Pages = Omit<ReturnType<typeof usePagination>, "visible">;
