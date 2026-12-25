/** Lower case, no accents, hyphens or apostrophes, so “Wi-Fi” and “wifi” match. */
export const normalise = (text: string) =>
  text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\-’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
