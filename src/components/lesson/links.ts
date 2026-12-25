export interface Link { from: string; to: string; both: boolean; label?: string }

/** Reads 'a>b: label' or 'a<>b' from a diagram. */
export const readLink = (text: string): Link => {
  const [ends, label] = text.split(/:\s(.+)/)
  const both = ends.includes('<>')
  const [from, to] = ends.split(both ? '<>' : '>')
  return { from, to, both, label }
}
