import type { SectionId } from '../types'

/** One entry for each written lesson. Its text is in `<domain>/<id>.ts` and loads only when it is opened. */
export const catalogue: Record<string, { summary: string; /** Optional sections this lesson leaves out. */ without?: SectionId[] }> = {
  'what-is-electricity': { summary: 'Matter is full of charge. Electricity is what happens when some of it is pushed along.' },
  'voltage-current-resistance': { summary: 'A push, a flow and an obstacle: three quantities that describe every circuit.' },
  'what-is-a-semiconductor': { summary: 'A material that conducts exactly as well as you ask it to, once you add the right impurities.' },
  'what-is-a-transistor': { summary: 'A switch with no moving parts, worked by a voltage. Everything digital is made of these.' },
  'how-logic-gates-work': { summary: 'Join a few switches and they can answer a question. Join enough and they can think in steps.' },
  'understanding-binary': { summary: 'Why computers count with two digits, and how you can read what they write.' },
  'what-is-a-cpu': { summary: 'The part of a computer that follows instructions, one tiny step at a time, billions of times a second.' },
  'how-a-cpu-executes-instructions': { summary: 'Fetch, decode, execute: one short loop that runs every program ever written.' },
  'what-is-ram': { summary: 'A computer’s desk: fast, close at hand, and swept clean when the power goes.' },
  'what-is-a-microcontroller': { summary: 'A whole computer on one chip, hidden inside the things you would never call computers.' },
  'how-sensors-work': { summary: 'How warmth, light and movement become numbers that a machine can use.' },
  'how-wifi-works': { summary: 'Your phone and your router hold a fast, polite, private conversation using invisible light.' },
  'connecting-to-the-internet': { summary: 'The second between joining a network and seeing a page, taken apart step by step.' },
  'smartwatch-and-smartphone': { summary: 'How two devices share one life over a radio link that is switched off almost all the time.' },
  'how-a-computer-boots': { summary: 'From a chip that knows nothing to a login screen, one careful handover at a time.' },
}
