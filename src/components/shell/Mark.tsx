/** Five layers would be too many for a small sign, so it shows three: what one sees, what connects, and what carries. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden>
      <path d="M14 15.5 2.5 20.7 14 26l11.5-5.3z" fill="var(--amber)" />
      <path d="M14 8.8 2.5 14 14 19.3 25.5 14z" fill="var(--cyan)" />
      <path d="M14 2 2.5 7.3 14 12.5l11.5-5.2z" fill="var(--violet)" />
    </svg>
  )
}
