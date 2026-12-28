import { cite } from '@/content/sources'
import { simply, technically } from '@/content/write'
import type { SecurityCase } from '../types'

export default {
  id: 'enterprise',
  intro: [
    ...simply('Northwind Bakery is invented: forty people, two shops, an office, a web shop and an oven that is online. Somebody has clicked, and a password is gone. This page follows it through the company, and asks at each station: who could have noticed it, and what would have stopped it here?'),
    ...technically('The kill chain of a small company, seen as a series of borders between identities, zones and logs. The measures are ordered by how early they break the chain. The figures for likelihood and harm are opinions to argue about, not measurements.'),
    'The same company appears in nine incidents in [the watch room](/security/soc). There you decide yourself. Here you see the building plan. You can switch its protections on and off in [the drawing](/visualizations/company-under-attack).',
  ],
  diagram: {
    label: 'The way of a stolen password from the mail through identity, laptop and network to the servers, with logs and copies beside it.',
    nodes: { mail: ['Mail', 0, 0, 'connection'], id: ['Identity: directory, second factor', 1, 0, 'code'], shop: ['Web shop in the cloud', 2, 0, 'code'], laptop: ['Laptops of the staff', 0, 1, 'machines'], fw: ['Firewall between zones', 1, 1, 'connection'], servers: ['Servers', 2, 1, 'machines'], ovens: ['Ovens, cameras, tills', 0, 2, 'machines'], logs: ['Central logs', 1, 2, 'logic'], copy: ['Copies that cannot be changed', 2, 2, 'logic'] },
    links: ['mail>laptop: link', 'mail<>id: sign-in', 'id<>shop: roles', 'laptop<>fw', 'fw<>servers', 'ovens<>fw', 'fw>logs: events', 'id<>fw: who may', 'servers>copy: every night'],
    frames: [{ name: 'Inside', from: [0, 1], to: [2, 2] }],
  },
  layers: [
    { name: 'Mail', role: 'The door through which everybody may come in.', protects: 'the people from the crudest messages', trusts: 'the domain of the sender, if it proves itself', weak: 'A domain that only looks similar passes every check.', control: 'Checks of the sender (SPF, DKIM, DMARC), a mark for mail from outside, a button for reporting.', to: '/security/soc/phishing' },
    { name: 'Identity', role: 'Decides who somebody is, and what they may do.', protects: 'nearly everything. It is the true border of the company', trusts: 'what the person knows and has', weak: 'Old protocols and exceptions that ask only for the password.', control: 'A second factor without exceptions, better passkeys. Separate accounts for administration.', to: '/learn/identity-and-access' },
    { name: 'Laptops', role: 'Where people work, and where programs start.', protects: 'the work of one person', trusts: 'the image from which it was set up', weak: 'The same local administrator password on all of them turns one lost laptop into forty.', control: 'A different one on each device (Windows LAPS), no administrator rights in daily work, a protection program that reports to a central place.', to: '/learn/windows-security' },
    { name: 'Zones', role: 'Staff, shops, servers, devices and guests live apart.', protects: 'each zone from its neighbours', trusts: 'the rules, as long as somebody looks after them', weak: 'Exceptions that were meant for an afternoon.', control: 'Everything is forbidden that is not needed. Each exception has a name and an end date.', to: '/lab/defence/security-zones' },
    { name: 'Servers', role: 'Orders, recipes, salaries, directory.', protects: 'what the company lives on', trusts: 'the directory', weak: 'Whoever controls the directory controls everything.', control: 'Few administrators, from few computers, with every step recorded.', to: '/learn/enterprise-security-architecture' },
    { name: 'Web shop', role: 'The only part that everybody may reach.', protects: 'customers and orders', trusts: 'roles instead of stored keys', weak: 'A mistake in a program or in a setting is open to the whole world.', control: 'Its own account, its own rights, no way back into the office.', to: '/learn/cloud-security' },
    { name: 'Logs', role: 'Write down what happens everywhere.', protects: 'the memory of the company', trusts: 'clocks that agree', weak: 'Nobody reads them. Or they lie on the machine that is attacked.', control: 'A central copy, ten good rules, and one person for whom it is part of the job.', to: '/learn/security-operations' },
    { name: 'Copies', role: 'The last line, when everything else has failed.', protects: 'the existence of the company', trusts: 'nobody. That is the point', weak: 'A copy that has never been restored is a hope.', control: 'One that nobody can change, and a rehearsal twice a year.', to: '/security/soc/ransomware' },
  ],
  boundaries: [
    { between: 'Internet and mail', guard: 'Checks of the sender, and a filter. Something always gets through.' },
    { between: 'Password and account', guard: 'The second factor. Here most attempts end, if there are no exceptions.' },
    { between: 'Staff and servers', guard: 'The firewall and the rights of each account.' },
    { between: 'Devices and everything else', guard: 'A zone of their own. A zone of their own. The control asks the ovens. No oven begins a conversation, neither in the house nor with its maker.' },
    { between: 'Office and web shop', guard: 'Two separate accounts. A break-in on one side gives nothing on the other.' },
    { between: 'Company and service providers', guard: 'A contract, an account that is opened only when it is needed, and a record of what was done.' },
  ],
  threats: [
    { threat: 'A password is given away on a false page', kind: 'Spoofing', at: 'Identity', likely: 5, harm: 4, control: 'Passkeys. Until then a second factor with a number.' },
    { threat: 'All files are encrypted, and money is demanded', kind: 'Denial of service', at: 'Servers', likely: 3, harm: 5, control: 'Copies that cannot be changed, separate zones, a plan for the first hour.' },
    { threat: 'A customer pays an invoice with a changed bank account', kind: 'Tampering', at: 'Mail', likely: 4, harm: 4, control: 'A new account is confirmed by a call to a known number.' },
    { threat: 'An account of a service provider is used at night', kind: 'Spoofing', at: 'Zones', likely: 3, harm: 5, control: 'Open only on request, with a second factor, and with an end.' },
    { threat: 'Customer data is taken along by somebody who leaves', kind: 'Information disclosure', at: 'Servers', likely: 2, harm: 4, control: 'Rights by task, and a comparison with ordinary days.' },
    { threat: 'A key of the cloud is published by mistake', kind: 'Information disclosure', at: 'Web shop', likely: 3, harm: 4, control: 'Roles instead of keys. A check before every publication.' },
    { threat: 'From one laptop to the administrator of the whole directory', kind: 'Elevation of privilege', at: 'Laptops', likely: 2, harm: 5, control: 'Administrators never sign in on ordinary laptops.' },
    { threat: 'Somebody deletes the logs, and nobody can say what happened', kind: 'Repudiation', at: 'Logs', likely: 2, harm: 4, control: 'A copy in another place, written at once, not deletable.' },
  ],
  weaknesses: [
    { name: 'One person knows everything', text: 'The administrator is ill, and nobody else knows how the copy is restored. A sealed envelope and a second person cost nothing.' },
    { name: 'Things that nobody has on a list', text: 'You cannot protect what you do not know of. The inventory is dull, and it stands first in almost every framework.' },
    { name: 'Rights that only grow', text: 'After eight years and three jobs in the company an account may read everything. Nobody has given it all of that on purpose.' },
    { name: 'An expensive tool without a reader', text: 'A system that collects all events prevents nothing. It needs a person with time, and rules that ring seldom enough to be believed.' },
  ],
  recommendations: [
    { who: 'In the first month', list: ['A second factor for everybody, and an end to all exceptions.', 'One copy that nobody can change, and a test of the restore.', 'A list of all devices, accounts and service providers.', 'Updates within days for everything that can be reached from outside.'] },
    { who: 'In the first year', list: ['Separate zones, with the devices first.', 'Different local administrator passwords on each computer.', 'Central logs and ten rules, each with a sentence on what to do.', 'A rehearsal: an afternoon with one of the nine incidents, with pen and paper.'] },
    { who: 'After that, and always', list: ['Each quarter a look at rights, exceptions and accounts of people who have left.', 'Each incident ends with one change to the system.', 'Thanks for every report, also for the wrong ones.'] },
  ],
  references: [cite('csf2', 'Six functions, from governing to recovering, as an order for the whole.'), cite('cisControls', 'Measures in an order, with the inventory first.'), cite('nistZeroTrust', 'Why the place in the network proves nothing.'), cite('cisaRansomware', 'What to prepare, and what to do in the first hours.'), cite('msLaps', 'A different local administrator password on each computer.'), cite('dmarc', 'How a domain says who may send in its name.')],
} satisfies SecurityCase
