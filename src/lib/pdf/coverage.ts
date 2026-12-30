/** Characters the app's own fonts (Figtree and Bricolage Grotesque) can both print. Read from the font files. */
const OWN_FONTS =
  "\\u0020-\\u007e\\u00a0-\\u00a3\\u00a5-\\u00ac\\u00ae-\\u0107\\u010a-\\u0113\\u0116-\\u011b\\u011e-\\u0123\\u0126-\\u0127" +
  "\\u012a-\\u012b\\u012e-\\u0133\\u0136-\\u0137\\u0139-\\u013e\\u0141-\\u0148\\u014a-\\u014d\\u0150-\\u015b\\u015e-\\u0161" +
  "\\u0164-\\u0165\\u016a-\\u017e\\u01cd-\\u01ce\\u0218-\\u021b\\u0237\\u02c6-\\u02c7\\u02d8-\\u02dd\\u1e80-\\u1e85" +
  "\\u1e9e\\u1ef2-\\u1ef3\\u2013-\\u2014\\u2018-\\u201a\\u201c-\\u201e\\u2020-\\u2022\\u2026\\u2039-\\u203a" +
  "\\u2044\\u2070\\u2074-\\u2079\\u2080-\\u2089\\u20ac\\u20b9\\u2122\\u215b-\\u215e" +
  "\\u2190-\\u2193\\u2212\\u2260\\u2264-\\u2265";

/** Characters the backup font (Noto Sans) can print. */
const BACKUP_FONT =
  "\\u0020-\\u007e\\u00a0-\\u0377\\u037a-\\u037f\\u0384-\\u038a\\u038c\\u038e-\\u03a1\\u03a3-\\u03e1\\u03f0-\\u052f" +
  "\\u0900-\\u097f\\u10fb\\u1ab0-\\u1ac0\\u1ac5\\u1ac7-\\u1ace\\u1c80-\\u1c88\\u1d00-\\u1df9\\u1dfb-\\u1f15" +
  "\\u1f18-\\u1f1d\\u1f20-\\u1f45\\u1f48-\\u1f4d\\u1f50-\\u1f57\\u1f59\\u1f5b\\u1f5d\\u1f5f-\\u1f7d" +
  "\\u1f80-\\u1fb4\\u1fb6-\\u1fc4\\u1fc6-\\u1fd3\\u1fd6-\\u1fdb\\u1fdd-\\u1fef\\u1ff2-\\u1ff4\\u1ff6-\\u1ffe\\u2000-\\u2027" +
  "\\u202f-\\u205f\\u2070-\\u2071\\u2074-\\u208e\\u2090-\\u209c\\u20a0-\\u20c0\\u20f0\\u2100-\\u215f\\u2183-\\u2184" +
  "\\u2189\\u2212\\u25cc\\u2c60-\\u2c7f\\u2de0-\\u2e5d\\ua640-\\ua69f\\ua700-\\ua7ca\\ua7d0-\\ua7d1" +
  "\\ua7d3\\ua7d5-\\ua7d9\\ua7f2-\\ua7ff\\ua8ff\\ua92e\\uab30-\\uab6b\\ufb00-\\ufb06\\ufe00" +
  "\\ufe20-\\ufe2f";

const ownWord = new RegExp(`^[${OWN_FONTS}]*$`, "u");
const unprintable = new RegExp(`[^\\s${OWN_FONTS}${BACKUP_FONT}]`, "gu");

/** True if a word needs the backup font, e.g. "₦5,000" or "Adébáyọ̀". */
export const needsBackupFont = (word: string) => !ownWord.test(word);

/** Characters no font in the PDF has, such as emoji. They would print as empty boxes. */
export const findUnprintable = (text: string): string[] => [...new Set(text.normalize("NFC").match(unprintable))];
