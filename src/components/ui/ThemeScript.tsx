"use client";

import { useLayoutEffect } from "react";
import { applySavedTheme, themeScript } from "@/lib/theme";

/**
 * Sets the saved theme before the first paint. The script does it while the server's HTML loads.
 * React never runs scripts in the browser and warns about them, so there it is marked as plain text.
 * Some error pages are built entirely in the browser, so the effect sets the theme on those.
 */
export function ThemeScript() {
  useLayoutEffect(applySavedTheme, []);
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeScript }}
    />
  );
}
