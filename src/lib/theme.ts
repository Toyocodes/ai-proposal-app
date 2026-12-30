export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "koya-theme";

/** Runs in <head> before the first paint, so a saved dark theme never flashes light. */
export const themeScript = `(function(){try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="dark")document.documentElement.setAttribute("data-theme","dark")}catch(e){}})()`;

/** The same, for a page that React builds in the browser, where the script above doesn't run. */
export function applySavedTheme() {
  try {
    if (localStorage.getItem(THEME_STORAGE_KEY) === "dark") document.documentElement.dataset.theme = "dark";
  } catch {
    // Storage can be blocked. The page stays light.
  }
}
