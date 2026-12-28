import { cite } from '@/content/sources'
import { need, test } from '@/systems/projects/write'
import type { SecurityProject } from '../types'

export default {
  id: 'enterprise-threat-model',
  objective: 'Write a threat model for a company with fifty people, two sites and one cloud: what is worth protecting, where trust changes, forty threats with a rating, the ten that matter, and eight measures that a small company can really carry out.',
  prerequisites: [need('Threat modelling', '/learn/threat-modelling'), need('Enterprise security architecture', '/learn/enterprise-security-architecture'), need('Risk and governance', '/learn/risk-and-governance'), need('Drawing: a company under attack', '/visualizations/company-under-attack'), need('Experiment: arrange the zones of a company', '/lab/defence/security-zones'), need('Threat model workspace', '/security/threat-model')],
  setup: ['The threat model workspace, or a table on paper with six columns.', 'A drawing of the company, large enough for notes.', 'The company, invented: Harbour Dental, a group practice with fifty people in two places, a server room, X-ray machines, and mail and folders in a cloud.'],
  safety: 'A finished threat model is a map of weak places. Store it like a password, and give it only to those who work with it. If you do this for a real company, get the permission of its management in writing first.',
  requirements: ['At most seven assets, each with the person who would miss it first.', 'All borders of the drawing are named. Threats are looked for at each of them.', 'Forty threats, with likelihood and harm from 1 to 5 and a kind from STRIDE.', 'The ten with the highest product are treated. For the others a sentence says why they wait.', 'Each measure names the threats that it covers, its price in effort, and the person who does it.', 'The rating is repeated after the measures.'],
  architecture: {
    label: 'Main site with laptops, server zone and X-ray devices, a second site over a tunnel, mail and folders in the cloud, and suppliers who maintain from outside. Three borders are still missing: around the visitors, the servers and the backup.',
    nodes: { people: ['Fifty people, laptops', 0, 0, 'machines'], cloud: ['Cloud: mail, folders, sign-in', 1, 0, 'connection'], suppliers: ['Suppliers, remote maintenance', 2, 0, 'connection'], net: ['Practice network', 1, 1, 'connection'], servers: ['Servers: patient database', 2, 1, 'logic'], backup: ['Backup', 3, 1, 'matter'], guests: ['Visitor Wi-Fi', 0, 1, 'connection'], second: ['Second site, tunnel', 0, 2, 'machines'], devices: ['X-ray, cameras, doors', 1, 2, 'machines'] },
    links: ['people<>cloud', 'people<>net', 'guests>net: today without a border', 'net<>servers: no border yet', 'suppliers>servers: open port', 'servers>backup: same network', 'second<>net', 'devices<>net'],
  },
  steps: [
    { title: 'Name the assets, and who would miss them', text: 'Not computers, but what the practice lives on. Ask at each: who calls first when it is gone, and after how many hours?', output: `Asset                        Missed first by            Bearable for
1  Patient records           dentists, next morning     4 hours
2  Calendar                  reception, at once         1 hour
3  X-ray pictures            dentists                   1 day
4  Money and account data    management                 1 week
5  Trust of the patients     everybody                  not at all, if notes get out
6  Mail                      reception                  1 day
7  Being able to work        everybody                  2 days` },
    { title: 'Draw the borders', text: 'The drawing on this page shows today. Mark six borders: people and cloud, visitors and practice, laptops and servers, servers and backup, suppliers and servers, first and second site. Three of them do not exist yet: visitors and staff share one network, every laptop reaches the servers, and the backup stands beside the server. A border that is missing is a finding before you have named a single threat.' },
    { title: 'Collect forty threats', text: 'Go from place to place, and ask the six questions of STRIDE at each. S pretends to be somebody else, T changes something, R denies having done it, I learns too much, D stops the work, E gets more rights. The first fifteen are easy. The good ones often come after the twenty-fifth. This is the finished list, with a rating to argue about.', output: `No  Kind  Threat                                                         Likely Harm  Product
People and mail
 1  S     A stolen password opens the mail                               5      4     20
 2  S     A caller “from IT” gets a code read out                        4      4     16
 3  T     An invoice arrives with a changed account number               4      4     16
 4  I     A letter with patient data goes to the wrong address           4      3     12
 5  E     A former employee still has access                             3      3      9
 6  R     Reception shares one account, nobody knows who changed what    4      3     12
Laptops
 7  D     Ransomware comes with an attachment                            4      5     20
 8  I     A laptop is stolen from a car                                  3      4     12
 9  E     An old browser lets a program in                               3      4     12
10  T     A private USB stick brings a program along                     2      3      6
11  E     Daily work is done with administrator rights                   4      4     16
12  I     The waiting room can read the screen                           3      2      6
Servers
13  I     Every laptop reaches the patient database                      3      5     15
14  D     The backup is reachable, and is encrypted too                  4      5     20
15  E     An old server gets no updates                                  3      4     12
16  R     Nobody reads the logs                                          4      3     12
17  D     The power fails in the server room                             2      4      8
18  E     One administrator password fits everywhere                     3      4     12
Cloud
19  I     A folder is shared with everybody who has the link             3      5     15
20  E     A cloud key stands in a script                                 2      5     10
21  D     The provider is down for a day                                 2      4      8
22  I     A new rule quietly forwards mail outside                       3      4     12
23  E     The cloud administrator signs in without a second factor       3      5     15
24  I     Data is kept longer than needed                                3      3      9
Network
25  I     Visitor Wi-Fi reaches the practice                             3      4     12
26  E     The port for remote maintenance is open to the world           3      5     15
27  D     The tunnel between the sites fails                             3      3      9
28  E     The router at the second site is never updated                 3      4     12
29  S     An unknown device is plugged into a socket                     2      4      8
30  S     Names lead to a wrong server                                   1      4      4
Devices
31  E     The X-ray computer runs an old system                          3      4     12
32  S     A camera still has its first password                          3      3      9
33  I     The printer keeps copies of letters                            2      3      6
34  T     The door system can be reached from the office                 2      3      6
35  T     Measured values are changed on the way                         1      5      5
Suppliers and building
36  T     An update of the practice software is poisoned                 1      5      5
37  S     The support account of a supplier is taken over                2      5     10
38  D     A supplier goes out of business                                2      4      8
39  D     Fire or water at the main site                                 1      5      5
40  I     Papers lie in the bin                                          3      2      6` },
    { title: 'Find the ten that matter', text: 'In this list, three threats reach 20, three reach 16 and four reach 15. That makes ten, and 21 more lie between 8 and 14. Now look at the ten with your head. Do any belong together? Numbers 7 and 14 are one story: ransomware that also reaches the backup is no bad day but the end of the practice.', output: `20   1  stolen password opens the mail
20   7  ransomware by attachment
20  14  backup encrypted too
16   2  caller gets a code
16   3  invoice with a changed account
16  11  daily work with administrator rights
15  13  every laptop reaches the database
15  19  folder shared by link
15  23  cloud administrator without a second factor
15  26  remote maintenance open to the world` },
    { title: 'Choose measures, not products', text: 'A good measure covers several threats. Write down the numbers that it covers, and who does it. Eight are enough for a year.', output: `    Measure                                        Covers             Effort   Who
A   Passkeys for mail and cloud, for everybody     1, 2, 23, partly 18   weeks    IT
B   Backup in another building that nobody can     14, 7, 39             days     IT
    delete from inside; restore test each quarter
C   No administrator rights in daily work          11, 7, 9              weeks    IT
D   Servers in a zone of their own; laptops only   13, 15, partly 7      days     IT, supplier
    reach the practice software
E   Maintenance only on request, through a VPN     26, 37                a day    supplier
F   New account numbers are confirmed by phone,    3                     an hour  accounts
    with a number that is already known
G   No open links in the cloud, checked monthly;   19, 22                a day    IT, reception
    alarm for new forwarding rules
H   Visitor Wi-Fi in a network of its own          25                    an hour  IT` },
    { title: 'Rate again, honestly', text: 'A measure changes likelihood or harm, and seldom both. The backup does not make ransomware less likely. It turns the harm from 5 into 3, because the practice stands still for a day, and not for ever.', output: `Threat   Before        After         Changed by
 1       5 x 4 = 20    1 x 4 =  4    A
 7       4 x 5 = 20    3 x 3 =  9    B, C, D
14       4 x 5 = 20    1 x 5 =  5    B
 2       4 x 4 = 16    2 x 4 =  8    A: a passkey has no code to read out
 3       4 x 4 = 16    1 x 4 =  4    F
11       4 x 4 = 16    1 x 4 =  4    C
13       3 x 5 = 15    2 x 5 = 10    D
19       3 x 5 = 15    1 x 5 =  5    G
23       3 x 5 = 15    1 x 5 =  5    A
26       3 x 5 = 15    1 x 5 =  5    E` },
    { title: 'Write the page for the management', text: 'Nobody there will read forty lines. One page has to do: what could end the practice, what it costs to prevent it, what remains, and one decision that only they can make. Here it is the decision about the X-ray computer (31): replace it for much money, or put it into a corner of the network where only the server may speak to it, and live with the rest.' },
  ],
  explanation: [
    'Forty threats look like too many, and are the point. Whoever stops at ten has written down what was in the news. The later ones come from looking at the drawing: the printer, the former employee, the support account of a supplier.',
    'The numbers are opinions with a decimal system. They help to sort and to argue, and are no measurement. If two people differ by two points, talk about the reason, and write it down.',
    'Seven of the eight measures cost little money. They cost habits. That is why the column with the name is as important as the one with the measure.',
  ],
  tests: [
    test('Write each of the forty threats next to a border or a place in your drawing.', 'All find a place. A border without a single threat shows you where nobody has looked.'),
    test('Remove measure B, and rate 7 and 14 again.', 'Both rise again, 14 to 20. One measure carries the survival of the practice, so its test belongs into the calendar.'),
    test('Read the list to somebody at the reception.', 'They name a threat that you do not have. They always do.'),
    test('Ask for each of the thirty threats that wait: why?', 'There is a sentence for each group, for example “X-ray network: decision of the management by March”.'),
    test('Play the case “a caller gets a code” through after measure A.', 'There is no code that could be read out. The caller will try something else, probably the invoice.'),
  ],
  result: 'A model with seven assets, six borders, forty rated threats, eight measures with names, and one page for the management.',
  report: ['The page for the management, with one decision.', 'Assets, and how long each may be missing.', 'The drawing with borders, today and after the measures.', 'The list of forty, sorted, with ratings.', 'The eight measures, with threats covered, effort, person and date.', 'Ratings before and after, and what is accepted, by whom.', 'The date of the next review, and what would bring it forward.'],
  real: ['Health data stand under special laws in many countries, with duties to report a loss within a short time. A lawyer belongs to the real project.', 'Real companies have more than forty threats, and start with a catalogue such as ATT&CK or the controls of CIS, so that nothing usual is forgotten.', 'Likelihoods here are guesses. Reports of your country’s security office about small companies make better ones.', 'A model ages within months. A new practice software, a third site or a new law is a reason to open it again.'],
  checked: 'A worked example on paper for an invented practice. The forty products and their order were calculated with a small Python program. All ratings are opinions, and no real company was examined.',
  improvements: ['Draw an attack tree for “the practice stands still for a week”, and mark which measure cuts which branch.', 'Look up five of the threats in ATT&CK, and find out what one would see of them in a log.', 'Use the workspace for risk and controls, and compare its order with yours.', 'Do it once more for your own household. Ten threats are enough, and the backup is the first question there, too.'],
  references: [cite('nist80030', 'Assessing likelihood and impact, with scales and their limits.'), cite('stride', 'The six kinds of threats.'), cite('attack', 'What attackers have been seen to do, sorted by purpose.'), cite('cisControls', 'A public list of measures, sorted into 18 groups.'), cite('cisaRansomware', 'Preparing for ransomware, with backups first.')],
} satisfies SecurityProject
