import type { Finish } from './types'

/** Colour, metalness and roughness of each finish. The coloured ones follow the theme. */
export const finishes: Record<Finish, [dark: string, light: string, metal: number, rough: number]> = {
  steel: ['#97a1b8', '#aab2c5', 0.9, 0.32], dark: ['#1f2740', '#2a3350', 0.3, 0.5], gold: ['#c9a469', '#c39a55', 0.85, 0.32], copper: ['#c98757', '#c07b49', 0.85, 0.35], board: ['#22235a', '#39357a', 0.2, 0.62],
  silicon: ['#3a4468', '#5b6690', 0.7, 0.25], plastic: ['#12172b', '#222a45', 0.05, 0.62], ceramic: ['#d8c6a4', '#d8c6a4', 0.05, 0.7], glass: ['#8d97ad', '#8d97ad', 0.1, 0.1],
  violet: ['violet', 'violet', 0.3, 0.45], cyan: ['cyan', 'cyan', 0.3, 0.45], amber: ['amber', 'amber', 0.4, 0.42], mint: ['mint', 'mint', 0.3, 0.45], rose: ['rose', 'rose', 0.2, 0.4],
}
