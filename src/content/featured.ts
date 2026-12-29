import type { StratumId } from './types'

/** Things worth an evening. Chosen by hand, one for each way of learning here. The first is shown large. */
export interface Feature { to: string; kind: string; title: string; about: string; tone: StratumId }
export const features: Feature[] = [
  { to: '/how-things-work/scenarios/open-a-website', kind: 'Story', title: 'What happens when you open a website', about: 'One tap, eleven machines, less than a second. Follow it through every one of them, and switch some off.', tone: 'connection' },
  { to: '/security/soc', kind: 'Watch room', title: 'Nine alarms at a small bakery', about: 'Read the logs, decide what is real, and find out what you missed.', tone: 'connection' },
  { to: '/visualizations/cpu-cycle', kind: 'Visualization', title: 'Fetch, decode, execute', about: 'What a processor does in one step of a program.', tone: 'logic' },
  { to: '/networks/troubleshoot', kind: 'Exercise', title: 'Find the fault', about: 'Nine calls for help. Choose your tests well.', tone: 'connection' },
  { to: '/lab/memory-scheduling/cache-hits', kind: 'Experiment', title: 'Walk through an array', about: 'Why the order of two loops can cost four times the time.', tone: 'code' },
  { to: '/visualizations/learning-line', kind: 'Visualization', title: 'A line that learns', about: 'Two examples, small steps downhill, and nobody who tells it the answer.', tone: 'machines' },
]
