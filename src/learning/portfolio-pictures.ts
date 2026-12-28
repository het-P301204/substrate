import { pictureData } from './images'
import type { PortfolioProject } from './types'

/** The pictures of some entries as data addresses, for a page that needs no network. One that is gone is left out. */
export async function picturesOf(all: PortfolioProject[]): Promise<Map<string, string>> {
  const out = new Map<string, string>()
  for (const id of new Set(all.flatMap((p) => p.images))) { const data = await pictureData(id); if (data) out.set(id, data) }
  return out
}
