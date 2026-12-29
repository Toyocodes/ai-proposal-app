/** So that "WhatsApp’s  daily" and "whatsapp's daily" count as the same words. */
export const simplify = (text: string) =>
  text.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();
