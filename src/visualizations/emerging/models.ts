/** The courier of the lesson “How machines learn”: two trips, a line with two numbers, and gradient descent. */
export const TRIPS: [km: number, minutes: number][] = [[1, 5], [3, 9]]
export const STEPS = 20
/** Beyond this the line has left the picture, and going on would show nothing new. */
export const LOST = 1000

export interface Fit { step: number; w: number; b: number; /** Guess minus truth for each trip, in minutes. */ errors: number[]; /** Average of the squared errors. */ loss: number }
export interface LearnState extends Fit { run: Fit[]; rate: number }

const judge = (step: number, w: number, b: number): Fit => { const errors = TRIPS.map(([x, y]) => w * x + b - y); return { step, w, b, errors, loss: errors.reduce((sum, e) => sum + e * e, 0) / TRIPS.length } }

export function learn(rate: number, w = 1, b = 1): LearnState[] {
  const run = [judge(0, w, b)]
  while (run.length <= STEPS && run.at(-1)!.loss < LOST) {
    const last = run.at(-1)!, share = 2 / TRIPS.length
    const forW = share * last.errors.reduce((sum, e, i) => sum + e * TRIPS[i][0], 0), forB = share * last.errors.reduce((sum, e) => sum + e, 0)
    run.push(judge(last.step + 1, last.w - rate * forW, last.b - rate * forB))
  }
  return run.map((x) => ({ ...x, run, rate }))
}
