/** Every device is explained in the same order: from the outside in, then out again to the world. */
export const stages = [
  { id: 'understand', title: 'Understand the device' },
  { id: 'components', title: 'Explore its components' },
  { id: 'flow', title: 'Follow its data flow' },
  { id: 'software', title: 'Understand its software' },
  { id: 'connections', title: 'Understand its connections' },
  { id: 'security', title: 'Study its security' },
  { id: 'next', title: 'Where to go next' },
] as const
export type StageId = (typeof stages)[number]['id']

/** The rows of the device comparison, in order. */
export const specNames = {
  processor: 'Processor', memory: 'Working memory', storage: 'Storage', power: 'Powered by', energy: 'Typical power use', system: 'Software', links: 'Connections', offline: 'Without the internet', updates: 'Updates',
} as const

export const reachNames = { inside: 'Inside the device', nearby: 'Within a few metres', home: 'Around the building', world: 'To the wider world' } as const
export const placeNames = { device: 'Inside the device', nearby: 'Between nearby devices', home: 'On the local network', internet: 'Across the internet', cloud: 'In a data centre' } as const
/** Places that work with no internet connection. */
export const isLocal = (place: keyof typeof placeNames) => place !== 'internet' && place !== 'cloud'
