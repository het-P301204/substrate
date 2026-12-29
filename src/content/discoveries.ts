import type { DomainId } from './types'

/** Questions worth a few minutes. Each has a drawing that runs, a lesson that explains it, and a device in which it happens. */
export interface Discovery { id: string; question: string; hint: string; visual: string; lesson: string; device: string; domain: DomainId }
export const discoveries: Discovery[] = [
  { id: 'ssd', question: 'How does an SSD store information?', hint: 'It cannot overwrite. It has to erase a whole block to change one page.', visual: 'flash-blocks', lesson: 'hard-disks-and-ssds', device: 'laptop', domain: 'infrastructure' },
  { id: 'cpu', question: 'How does a CPU execute instructions?', hint: 'One short loop, billions of times a second.', visual: 'cpu-cycle', lesson: 'how-a-cpu-executes-instructions', device: 'desktop-pc', domain: 'computer-architecture' },
  { id: 'watch', question: 'How does a smartwatch talk to a phone?', hint: 'It hardly ever does. That is why its battery lasts.', visual: 'watch-phone-cloud', lesson: 'smartwatch-and-smartphone', device: 'smartwatch', domain: 'iot' },
  { id: 'wifi', question: 'How does Wi-Fi carry data?', hint: 'Everybody shares the same air, and somebody has to wait.', visual: 'wifi-communication', lesson: 'how-wifi-works', device: 'wifi-router', domain: 'wireless' },
  { id: 'transistor', question: 'How does a transistor act as a switch?', hint: 'A tiny signal opens the way for a large current.', visual: 'transistor-switch', lesson: 'what-is-a-transistor', device: 'smartphone', domain: 'electronics' },
  { id: 'dns', question: 'How does a name become an address?', hint: 'Nobody has the whole list. Somebody knows whom to ask.', visual: 'dns-lookup', lesson: 'how-dns-works', device: 'wifi-router', domain: 'networking' },
  { id: 'adder', question: 'How can a few switches add?', hint: 'Two gates make a digit, and one carries it on.', visual: 'half-full-adder', lesson: 'how-logic-gates-work', device: 'laptop', domain: 'digital-logic' },
  { id: 'learns', question: 'How does a machine learn from examples?', hint: 'Small steps downhill, and nobody who tells it the answer.', visual: 'learning-line', lesson: 'how-machines-learn', device: 'smart-speaker', domain: 'emerging' },
  { id: 'arm', question: 'How does a robot arm hold still?', hint: 'It never does. It corrects itself, again and again.', visual: 'feedback-control', lesson: 'pid-control', device: 'robot', domain: 'robotics' },
  { id: 'memory', question: 'How can every program start at address 0?', hint: 'Each one is told a different truth.', visual: 'virtual-memory', lesson: 'virtual-memory', device: 'desktop-pc', domain: 'computer-architecture' },
]
