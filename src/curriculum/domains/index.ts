import type { Domain, DomainId, Level, Stage, Stratum, StratumId } from '../types'

export const strata: Stratum[] = [
  { id: 'matter', name: 'Matter', summary: 'Charge, circuits and crystals. Everything above is a clever arrangement of this.' },
  { id: 'logic', name: 'Logic', summary: 'Switches become decisions, and decisions become machines that calculate.' },
  { id: 'code', name: 'Code', summary: 'Instructions that turn one general machine into any machine you need.' },
  { id: 'connection', name: 'Connection', summary: 'Machines that talk: through copper, glass and empty air, and safely.' },
  { id: 'machines', name: 'Machines', summary: 'Everything below, assembled into things that sense, decide and move.' },
]

export const levels: Record<Level, { name: string; meaning: string }> = {
  1: { name: 'Beginner', meaning: 'Assumes nothing.' },
  2: { name: 'Foundational', meaning: 'Builds on a few beginner ideas.' },
  3: { name: 'Intermediate', meaning: 'Combines several foundations.' },
  4: { name: 'Advanced', meaning: 'Needs a long chain of earlier topics.' },
}

/** Every subject answers these eight questions, in this order. */
export const stages: Record<Stage, { name: string; question: string }> = {
  1: { name: 'Absolute fundamentals', question: 'What is it?' },
  2: { name: 'Basic concepts', question: 'How does it work?' },
  3: { name: 'Components', question: 'What is it made of?' },
  4: { name: 'Internal operation', question: 'What happens inside?' },
  5: { name: 'Practical application', question: 'Where is it used?' },
  6: { name: 'System integration', question: 'How does it communicate with other components?' },
  7: { name: 'Advanced engineering', question: 'How is it designed and optimised?' },
  8: { name: 'Security', question: 'How can it fail, be attacked or be protected?' },
}

/** Within a layer, the order here is the order on screen. */
export const domains: Domain[] = [
  {
    id: 'electronics', letter: 'A', name: 'Foundations of electronics', stratum: 'matter', art: 'electricity',
    summary: 'Electricity from zero, and the parts that steer it.',
    question: 'What is actually flowing in a wire?',
    intro: 'Start here if you have never touched electronics. A handful of ideas about charge, and a small set of parts, explain almost every circuit you will ever meet.',
    prerequisites: [],
  },
  {
    id: 'digital-logic', letter: 'B', name: 'Digital electronics and logic', stratum: 'logic', art: 'digital-logic',
    summary: 'Turning two voltages into numbers, decisions and memory.',
    question: 'How does a switch learn to add?',
    intro: 'Agree that a high voltage means one and a low voltage means zero, and circuits can start to reason. From that agreement come arithmetic, memory and every digital device.',
    prerequisites: ['electronics'],
  },
  {
    id: 'computer-architecture', letter: 'C', name: 'Computer architecture', stratum: 'logic', art: 'computer-architecture',
    summary: 'How logic becomes a machine that follows instructions.',
    question: 'What happens in one tick of a processor?',
    intro: 'A processor does something simple, extremely often. Everything else in a computer exists to keep it supplied with instructions and data.',
    prerequisites: ['digital-logic'],
  },
  {
    id: 'embedded', letter: 'D', name: 'Embedded systems and microcontrollers', stratum: 'code', art: 'embedded',
    summary: 'Small computers that live inside other things.',
    question: 'What is thinking inside your washing machine?',
    intro: 'Most computers have no screen and no keyboard. They sit inside appliances, cars and tools, reading sensors and moving things, with little memory and no room for error.',
    prerequisites: ['electronics', 'computer-architecture'],
  },
  {
    id: 'operating-systems', letter: 'E', name: 'Operating systems and hardware', stratum: 'code', art: 'operating-systems',
    summary: 'The layer that shares one machine among many programs.',
    question: 'Who decides which program runs next?',
    intro: 'An operating system stands between programs and hardware. It starts the machine, shares it fairly, and stops one program from ruining the rest.',
    prerequisites: ['computer-architecture'],
  },
  {
    id: 'networking', letter: 'F', name: 'Networking and internet infrastructure', stratum: 'connection', art: 'networking',
    summary: 'How data finds its way across a room or a planet.',
    question: 'How does a message find one phone among billions?',
    intro: 'The internet is a large set of agreements about how to pass messages along. Learn them one layer at a time and it stops being a cloud and becomes a map.',
    prerequisites: ['computer-architecture'],
  },
  {
    id: 'wireless', letter: 'I', name: 'Wireless communication and radio', stratum: 'connection', art: 'wireless',
    summary: 'Data carried by invisible waves, and the engineering behind it.',
    question: 'How does data cross an empty room?',
    intro: 'Change a radio wave in an agreed pattern and it can carry data. Every wireless system is a different answer to the same trade between range, speed and energy.',
    prerequisites: ['electronics', 'networking'],
  },
  {
    id: 'infrastructure', letter: 'K', name: 'Storage, servers and infrastructure', stratum: 'connection', art: 'data-centres',
    summary: 'The machines and buildings behind the word “cloud”.',
    question: 'Where does the cloud keep your photo?',
    intro: 'Online services are ordinary computers at extraordinary scale. The hard problems are storage, power, heat and failure, and sharing work among machines that will sometimes break.',
    prerequisites: ['networking', 'operating-systems'],
  },
  {
    id: 'security', letter: 'J', name: 'Hardware security and cybersecurity', stratum: 'connection', art: 'security',
    summary: 'Keeping devices trustworthy when someone wants to break them.',
    question: 'How can a chip keep a secret?',
    intro: 'Security is not a feature added at the end. It runs through every layer, from keys fused into silicon to the updates a device accepts ten years later.',
    prerequisites: ['embedded', 'operating-systems', 'networking'],
    note: {
      title: 'Only what is yours to test',
      text: 'Every practical exercise here is authorised, defensive and isolated. Use equipment you own or have written permission to test, on a bench that is not connected to anyone else’s network. Attack techniques are explained as concepts, so that you can design against them.',
    },
  },
  {
    id: 'iot', letter: 'G', name: 'Internet of Things and smart devices', stratum: 'machines', art: 'iot',
    summary: 'Everyday objects that sense, connect and last for years.',
    question: 'What fits inside a watch?',
    intro: 'A connected device is almost every subject here folded into one object. Studying one shows how the layers meet, and what engineers gave up to make them fit.',
    prerequisites: ['embedded', 'networking', 'wireless'],
  },
  {
    id: 'robotics', letter: 'H', name: 'Robotics and automation', stratum: 'machines', art: 'robotics',
    summary: 'Machines that sense, decide and act on the world.',
    question: 'How does a robot stay steady?',
    intro: 'A robot closes the loop between measuring and moving. It senses where it is, compares that with where it should be, and corrects, many times each second.',
    prerequisites: ['electronics', 'embedded'],
  },
  {
    id: 'emerging', letter: 'L', name: 'Advanced emerging technologies', stratum: 'machines', art: 'ai-systems',
    summary: 'New chips, new kinds of computer, and what is still unproven.',
    question: 'What comes after today’s chips?',
    intro: 'The edge of the field, described honestly: what already works, what is being tested, and what is only a promise. Every topic rests on something in the layers below.',
    prerequisites: ['computer-architecture', 'iot', 'robotics'],
  },
]

const byId = new Map(domains.map((d) => [d.id, d]))
export const getDomain = (id: string) => byId.get(id as DomainId)
export const domain = (id: DomainId) => byId.get(id)!
export const domainsIn = (stratum: StratumId) => domains.filter((d) => d.stratum === stratum)
export const stratum = (id: StratumId) => strata.find((s) => s.id === id)!

/** Subject ids used before the curriculum existed. Saved links and notes may still contain them. */
export const formerDomains: Record<string, DomainId> = {
  physics: 'electronics', electricity: 'electronics', semiconductors: 'electronics', programming: 'computer-architecture',
  'data-centres': 'infrastructure', 'smart-devices': 'iot', 'ai-systems': 'emerging',
}
