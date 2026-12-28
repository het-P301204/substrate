/** Lower case, no accents, hyphens or apostrophes, so “Wi-Fi” and “wifi” match. */
export const normalise = (text: string) =>
  text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\-’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
