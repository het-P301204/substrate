import type { CategoryId, DeviceCategory, Evidence } from '../types'

/** The ten shelves of How things work, in reading order. */
export const categories: DeviceCategory[] = [
  { id: 'personal-computing', name: 'Personal computing', summary: 'Computers you sit down at.' },
  { id: 'mobile', name: 'Smartphones and mobile devices', summary: 'A computer, a camera and several radios in one pocket.' },
  { id: 'wearables', name: 'Wearables', summary: 'Devices that live on the body, with almost no room for a battery.' },
  { id: 'smart-home', name: 'Smart home and IoT', summary: 'Ordinary objects with a processor, a radio and an address.' },
  { id: 'networking', name: 'Networking equipment', summary: 'The boxes that carry everyone else’s messages.' },
  { id: 'consumer-electronics', name: 'Consumer electronics', summary: 'Screens and players for the living room.' },
  { id: 'robotics', name: 'Robotics and automation', summary: 'Machines that sense, decide and move.' },
  { id: 'automotive', name: 'Automotive technology', summary: 'A network of computers on wheels.' },
  { id: 'servers', name: 'Servers and data centres', summary: 'The far end of nearly everything you do online.' },
  { id: 'industrial', name: 'Industrial and embedded systems', summary: 'Small computers that run machines, for years at a time.' },
]
const byId = new Map(categories.map((x) => [x.id, x]))
export const category = (id: CategoryId) => byId.get(id)!

/** Shown beside every claim in a case study, and at the top of every device page. */
export const evidence: Record<Evidence, { name: string; meaning: string }> = {
  verified: { name: 'Published', meaning: 'Stated in a specification or datasheet that was opened and checked.' },
  claim: { name: 'Maker’s claim', meaning: 'Said by the company that sells it, and not measured independently.' },
  principle: { name: 'General principle', meaning: 'True of this kind of technology, whoever makes it.' },
  representative: { name: 'Representative', meaning: 'A typical arrangement. This exact product may differ.' },
  unknown: { name: 'Not published', meaning: 'The maker has not said. Any number you find is an estimate.' },
}
