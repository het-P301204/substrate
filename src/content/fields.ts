/** The fields of engineering by the names people look for. A field may be one domain, part of one, or a way across several. */
export interface Field { name: string; about: string; to: string; /** More doors into the same field. */ also?: { label: string; to: string }[] }
export const fields: Field[] = [
  { name: 'Electronics foundations', about: 'Charge, current, components, power.', to: '/explore/electronics', also: [{ label: 'Lab', to: '/lab/electronics' }] },
  { name: 'Digital electronics', about: 'Numbers, gates, memory and time.', to: '/explore/digital-logic', also: [{ label: 'Lab', to: '/lab/digital-logic' }] },
  { name: 'Computer architecture', about: 'Processors, memory and the board that joins them.', to: '/explore/computer-architecture', also: [{ label: 'Way through', to: '/systems' }, { label: 'Lab', to: '/lab/computer-architecture' }] },
  { name: 'Embedded systems', about: 'Small computers with one job.', to: '/explore/embedded', also: [{ label: 'Lab', to: '/lab/microcontroller' }] },
  { name: 'Operating systems', about: 'How one machine serves many programs.', to: '/explore/operating-systems', also: [{ label: 'Way through', to: '/systems' }, { label: 'Lab', to: '/lab/memory-scheduling' }] },
  { name: 'Networking', about: 'How messages find their way.', to: '/explore/networking', also: [{ label: 'Way through', to: '/networks' }, { label: 'Lab', to: '/lab/networking' }] },
  { name: 'Internet infrastructure', about: 'Names, routes, data centres, delivery.', to: '/explore/networking?subject=internet', also: [{ label: 'Lab', to: '/lab/internet' }] },
  { name: 'Internet of Things', about: 'Devices that measure, send and are looked after.', to: '/explore/iot', also: [{ label: 'Lab', to: '/lab/iot' }] },
  { name: 'Robotics', about: 'Machines that sense, decide and move.', to: '/explore/robotics', also: [{ label: 'Lab', to: '/lab/robotics' }] },
  { name: 'Wireless communication', about: 'Waves, antennas and sharing the air.', to: '/explore/wireless', also: [{ label: 'Lab', to: '/lab/wireless' }] },
  { name: 'Hardware engineering', about: 'From a requirement to a tested board.', to: '/engineering', also: [{ label: 'Handbook', to: '/engineering/handbook' }] },
  { name: 'Hardware security', about: 'Trust that begins in a chip.', to: '/security/areas/hardware', also: [{ label: 'Lab', to: '/lab/hardware-security' }] },
  { name: 'Cybersecurity', about: 'Notice, limit, prevent, repair.', to: '/security', also: [{ label: 'Watch room', to: '/security/soc' }, { label: 'Lab', to: '/lab/defence' }] },
  { name: 'Cloud infrastructure', about: 'Servers, storage, virtual machines and clusters.', to: '/explore/infrastructure', also: [{ label: 'Cloud networks', to: '/networks/areas/cloud' }] },
  { name: 'Emerging technologies', about: 'Learning machines, new chips, quantum computers.', to: '/explore/emerging' },
]
