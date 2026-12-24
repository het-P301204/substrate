import type { LearningPath, PathModule } from './types'

/** Representative journeys for Phase 1. `col` is the order along the map,
 *  `row` a half-lane within the five strata (0 to 9, bottom to top). */
export const modules: PathModule[] = [
  { id: 'charge', title: 'Charge on the move', domain: 'electricity', outcome: 'Explain voltage, current and resistance, and predict what a simple circuit will do.', minutes: 40, requires: [], col: 0, row: 0 },
  { id: 'switch', title: 'The silicon switch', domain: 'semiconductors', outcome: 'Describe how a voltage on a gate opens and closes a transistor.', minutes: 50, requires: ['charge'], col: 1, row: 0 },
  { id: 'waves', title: 'Fields that travel', domain: 'physics', outcome: 'Explain what a radio wave is, and how frequency and wavelength relate.', minutes: 45, requires: ['charge'], col: 1, row: 1 },
  { id: 'decisions', title: 'Switches that decide', domain: 'digital-logic', outcome: 'Build an adder from logic gates and follow a bit through it.', minutes: 45, requires: ['charge'], col: 2, row: 2 },
  { id: 'processor', title: 'One tick of a processor', domain: 'computer-architecture', outcome: 'Trace one instruction from fetch to result.', minutes: 60, requires: ['decisions'], col: 3, row: 3 },
  { id: 'microcontroller', title: 'A computer with one job', domain: 'embedded', outcome: 'Read a sensor and drive an output from firmware.', minutes: 60, requires: ['decisions'], col: 3, row: 4 },
  { id: 'machine-code', title: 'From source to bytes', domain: 'programming', outcome: 'Match lines of C to the machine instructions they become.', minutes: 55, requires: ['processor'], col: 4, row: 5 },
  { id: 'kernel', title: 'Sharing one machine', domain: 'operating-systems', outcome: 'Explain how a kernel schedules programs and protects memory.', minutes: 60, requires: ['machine-code'], col: 5, row: 4 },
  { id: 'packets', title: 'Cut, addressed, sent', domain: 'networking', outcome: 'Follow a packet through every layer and every hop.', minutes: 50, requires: [], col: 3, row: 6 },
  { id: 'wifi', title: 'How Wi-Fi works', domain: 'wireless', outcome: 'Explain how devices share the air, and how that air is kept private.', minutes: 25, requires: ['waves', 'packets'], col: 4, row: 7, lesson: 'how-wifi-works' },
  { id: 'cloud', title: 'Behind the word cloud', domain: 'data-centres', outcome: 'Describe what happens to a request once it reaches a data centre.', minutes: 45, requires: ['packets'], col: 5, row: 6 },
  { id: 'trust', title: 'Trust on a hostile network', domain: 'security', outcome: 'Explain how two strangers agree on a secret in public.', minutes: 55, requires: ['packets'], col: 7, row: 7 },
  { id: 'connected-sensor', title: 'A sensor that lasts', domain: 'iot', outcome: 'Design a sensor node around an energy budget.', minutes: 60, requires: ['microcontroller', 'wifi'], col: 6, row: 9 },
  { id: 'feedback', title: 'Measure, compare, correct', domain: 'robotics', outcome: 'Explain feedback control and tune a simple loop.', minutes: 60, requires: ['microcontroller'], col: 5, row: 8 },
  { id: 'perception', title: 'Machines that see', domain: 'ai-systems', outcome: 'Describe how a model turns pixels into a decision, and where it fails.', minutes: 55, requires: ['feedback'], col: 7, row: 8 },
]

export const paths: LearningPath[] = [
  { id: 'sand-to-software', name: 'From sand to software', tone: 'logic', promise: 'Follow one idea, the switch, until it is running a program.', modules: ['charge', 'switch', 'decisions', 'processor', 'machine-code', 'kernel'] },
  { id: 'through-the-air', name: 'Through the air', tone: 'connection', promise: 'Understand every step between pressing play and hearing music.', modules: ['charge', 'waves', 'packets', 'wifi', 'cloud', 'trust'] },
  { id: 'connected-sensor', name: 'A sensor that lasts', tone: 'matter', promise: 'Learn enough to design a small, secure, long-lived device.', modules: ['charge', 'decisions', 'microcontroller', 'wifi', 'connected-sensor'] },
  { id: 'machines-that-move', name: 'Machines that move', tone: 'machines', promise: 'From a spinning motor to a robot that notices its surroundings.', modules: ['charge', 'decisions', 'microcontroller', 'feedback', 'perception'] },
]

const byId = new Map(modules.map((m) => [m.id, m]))
export const getModule = (id: string) => byId.get(id)!
export const pathsWith = (moduleId: string) => paths.filter((p) => p.modules.includes(moduleId))
export const formatMinutes = (minutes: number) => {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`
}
