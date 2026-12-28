import type { Lesson } from '../../types'
import { cite } from '../../sources'
import { ask, ponder, right, simply, technically, wrong } from '../../write'

export default {
  id: 'what-is-a-semiconductor',
  intro: {
    what: 'A [[semiconductor]] is a material that sits between a [[conductor]] and an [[insulator]]. On its own it hardly conducts at all. With a pinch of the right impurity, or a nudge from a voltage, light or heat, it conducts as much as you want it to.',
    why: 'Metals always conduct and plastics never do. Neither can change its mind. To build a switch with no moving parts you need a material whose behaviour can be **controlled**.',
    problem: 'Early electronics used glass tubes with glowing filaments. They were large, hot and fragile. A crystal that does the same job has nothing in it to burn out, and can be made too small to see.',
    where: 'In every chip, LED, solar panel, camera sensor and phone charger. The material is nearly always silicon, one of the most common elements in the ground.',
    engineer: 'All of digital electronics rests on two regions of silicon meeting and behaving differently in each direction. Understand that junction and the transistor is one small step away.',
  },
  simple: [
    { type: 'statement', text: 'Imagine a theatre with every seat taken. Nobody can move along the row, because there is nowhere to go.' },
    'Pure silicon is that theatre. Each [[electron]] has its own seat, holding two atoms together. Push as hard as you like and nothing shuffles along. That is why pure silicon barely conducts.',
    'Now change one thing. Let in **one extra person** with no seat. They can wander freely, and so there is movement. Or take **one person out** and leave an empty seat. The neighbour moves into it, then the next neighbour moves into theirs, and the empty seat travels along the row in the other direction.',
    'Engineers do exactly this to silicon. They swap roughly one atom in a million, or even fewer, for a different element. One kind brings an extra electron. Another kind leaves an empty seat, which is called a [[hole]]. This careful spoiling is called [[doping]], and it turns a poor conductor into a useful one.',
    { type: 'note', title: 'Where the picture stops being true', text: 'The people in the row really move, and the empty seat only seems to. The same is true of holes. But treating a hole as a real thing with positive charge gives the right answer every time, so engineers do.' },
  ],
  fundamentals: [
    { type: 'concepts', items: [
      { name: 'Bond', body: 'Two atoms holding on to each other by sharing electrons. In silicon every atom has four outer electrons and shares them with four neighbours.' },
      { name: 'Free electron', body: 'An electron that is not part of a bond and can drift through the crystal.', term: 'electron' },
      { name: 'Hole', body: 'A bond with an electron missing. It moves, and acts like a positive charge.', term: 'hole' },
      { name: 'Doping', body: 'Mixing in a tiny, controlled amount of another element.', term: 'doping' },
      { name: 'n-type', body: 'Silicon doped with an element such as phosphorus, which has five outer electrons. Four make bonds and one is spare. The n stands for negative.' },
      { name: 'p-type', body: 'Silicon doped with an element such as boron, which has three outer electrons, so one bond is left short. The p stands for positive.' },
    ] },
    { type: 'visual', visual: 'lattice', caption: 'A flat sketch of a silicon crystal. Real silicon forms bonds in three dimensions, and real doping is far more sparse than four atoms in twenty-eight.' },
    'Both types are still electrically neutral. A phosphorus atom brings an extra electron, but also an extra positive charge in its nucleus to balance it. Doping adds charge that is free to **move**, not charge overall.',
  ],
  inside: [
    'The magic happens where p-type meets n-type. This border is called a p–n junction, and it lets current through in one direction only.',
    { type: 'walk', title: 'Inside a p–n junction', diagram: {
      label: 'A p-type region and an n-type region with an empty zone between them, connected to a battery.',
      nodes: { plus: ['Battery +', 0, 1, 'matter'], p: ['p-type: holes', 0, 0, 'logic'], gap: ['Empty zone', 1, 0], n: ['n-type: electrons', 2, 0, 'connection'], minus: ['Battery −', 2, 1, 'matter'] },
      links: ['p<>gap', 'gap<>n', 'plus>p', 'minus>n'],
    }, steps: [
      { title: 'They meet', body: 'Spare electrons near the border wander across and drop into holes. Both vanish, like seats being filled.', technical: 'Carriers diffuse from high concentration to low. Electrons that cross into p-type silicon recombine with holes, and the reverse happens on the other side.', at: ['p', 'n'] },
      { title: 'An empty zone forms', body: 'Next to the border there are now no free electrons and no holes. With nothing to carry charge, this thin strip behaves like an insulator.', technical: 'The fixed dopant ions left behind form the depletion region. Their charge creates an electric field that opposes further diffusion. In silicon the resulting built-in potential is about 0.6 to 0.7 V.', at: ['gap'] },
      { title: 'Push the right way', body: 'Connect + to the p side. Holes are pushed towards the border from one side and electrons from the other. The empty zone shrinks and vanishes, and current flows.', technical: 'Forward bias lowers the barrier. Current grows exponentially with voltage, which is why a silicon diode seems to switch on at about 0.6 to 0.7 V.', at: ['plus', 'p', 'gap', 'n', 'minus'] },
      { title: 'Push the wrong way', body: 'Swap the battery around. Holes and electrons are pulled away from the border, and the empty zone grows wider. Nothing flows.', technical: 'Reverse bias widens the depletion region. Only a tiny leakage current remains, until the field is strong enough for the junction to break down.', at: ['gap'] },
    ] },
    'A part made from one such junction is a [[diode]]: a one-way street for current. Put two junctions together with a control electrode and you have a [[transistor]].',
  ],
  deep: [
    ...simply(
      'Why silicon? It is not the best semiconductor at everything. It won because it is cheap, stays solid at high temperatures, and because silicon that has met oxygen forms a perfect skin of glass. That glass is a superb insulator, and every modern chip uses it or something like it to keep its parts separate.',
      'Heat matters more here than in metals. Warm a piece of copper and it conducts a little worse. Warm a piece of pure silicon and it conducts **better**, because shaking knocks more electrons out of their seats. Too much heat, and a chip loses control of which regions conduct. This is one reason chips slow themselves down when they are hot.',
      { type: 'expand', title: 'How does an LED make light?', text: 'When an electron drops into a hole, it loses a fixed amount of energy. In silicon that energy becomes heat. In some other semiconductors, such as gallium nitride, it comes out as light. The size of the drop decides the colour, which is why each LED colour needs a different material. A solar cell is the same process backwards: light goes in, and an electron and a hole come out.' },
    ),
    ...technically(
      'In a crystal, electrons may only have energies inside certain bands. The valence band holds the bonding electrons. The conduction band holds the free ones. Between them lies the [[band-gap]], which no electron can occupy. Silicon’s gap is about 1.12 electronvolts (eV) at room temperature. Insulators have gaps of several eV, and metals have none.',
      'Thermal energy lifts a few electrons across. In pure silicon at 300 K this gives around 10¹⁰ free electrons per cubic centimetre. That sounds like a lot until you compare it with 5 × 10²² atoms in the same volume. Doping dominates completely:',
      { type: 'formula', tex: '\\rho = \\frac{1}{q\\,\\mu\\,N}', inputs: [
        { symbol: 'N', name: 'phosphorus atoms per cm³', unit: '', min: 1e13, max: 1e17, value: 1e15, log: true },
      ], result: { symbol: 'ρ', name: 'resistivity of the silicon, in ohm-metres', unit: 'Ω·m', of: ({ N }) => 1 / (1.602e-19 * 0.135 * N * 1e6) }, say: ({ N }) => `One atom in ${Math.round(5e22 / N).toLocaleString('en-GB')} has been swapped. Pure silicon would be around 2,300 Ω·m, so this tiny change matters more than anything else about the material.` },
      'The formula assumes light doping and an electron mobility μ of 0.135 m² per volt-second. At higher doping, collisions with the dopant atoms lower the mobility.',
      { type: 'expand', title: 'Beyond silicon', text: 'Gallium nitride and silicon carbide have wide band gaps, about 3.4 and 3.3 eV. They withstand higher voltages and temperatures and switch faster, which is why small laptop chargers and electric cars use them. Gallium arsenide is used in radio amplifiers and lasers. For logic, silicon’s cost and its oxide are still hard to beat.' },
    ),
  ],
  world: [
    { type: 'examples', items: [
      { title: 'Smartphone', body: 'The main chip is doped silicon. So is the camera sensor, where light knocks electrons free and each pixel counts them. The screen’s light comes from organic semiconductors.', to: '/how-things-work/smartphone' },
      { title: 'Smartwatch', body: 'The green light on the back is a semiconductor turning current into light. The detector beside it is another, turning the reflected light back into current.', to: '/how-things-work/smartwatch' },
      { title: 'Laptop charger', body: 'Four diodes turn mains, which flows back and forth, into current that flows only one way.', to: '/how-things-work/laptop' },
      { title: 'Solar panels', body: 'Each panel is made of dozens of cells, and each cell is a very large p–n junction lying in the sun.' },
    ] },
  ],
  parts: [
    'A junction diode is the simplest useful semiconductor part. These are the pieces of one.',
    { type: 'explorer', diagram: {
      label: 'The regions of a diode from anode to cathode.',
      nodes: { anode: ['Anode contact', 0, 0, 'matter'], ptype: ['p region', 1, 0, 'logic'], depletion: ['Depletion region', 1, 1], ntype: ['n region', 2, 0, 'connection'], cathode: ['Cathode contact', 2, 1, 'matter'] },
      links: ['anode>ptype', 'ptype>depletion', 'depletion>ntype', 'ntype>cathode'],
    }, components: [
      { id: 'anode', name: 'Anode contact', purpose: 'Where current enters.', how: 'A metal pad that joins a wire to the p-type silicon.', technical: 'The silicon under the contact is doped very heavily, so that the metal makes an ohmic contact and not a second diode.', inputs: 'Current from the circuit', outputs: 'Holes into the p region', connects: 'The + side, when conducting', common: 'Aluminium or copper', topic: 'diodes-transistors' },
      { id: 'ptype', name: 'p region', purpose: 'Supplies holes.', how: 'Silicon with a little boron, so that some bonds are missing an electron.', technical: 'Typical acceptor concentrations are 10¹⁵ to 10¹⁸ per cubic centimetre.', inputs: 'Holes from the anode', outputs: 'Holes into the junction', connects: 'Anode and depletion region', common: 'Boron-doped silicon', topic: 'semiconductor-materials' },
      { id: 'depletion', name: 'Depletion region', purpose: 'Decides whether current may pass.', how: 'A strip with no free charge. It shrinks when you push one way and grows when you push the other.', technical: 'Usually a fraction of a micrometre wide. Because it separates charge, it also behaves as a small capacitor whose value depends on the voltage.', inputs: 'The voltage across the diode', outputs: 'A path, or a barrier', connects: 'Between the p and n regions', common: 'Forms by itself in every junction', topic: 'semiconductor-materials' },
      { id: 'ntype', name: 'n region', purpose: 'Supplies electrons.', how: 'Silicon with a little phosphorus, so that some electrons have no bond to sit in.', inputs: 'Electrons from the cathode', outputs: 'Electrons into the junction', connects: 'Depletion region and cathode', common: 'Phosphorus or arsenic doping', topic: 'semiconductor-materials' },
      { id: 'cathode', name: 'Cathode contact', purpose: 'Where current leaves.', how: 'The other metal pad. On the finished part, a painted band marks this end.', inputs: 'Current from the n region', outputs: 'Current back to the circuit', connects: 'The − side, when conducting', common: 'Marked with a stripe', topic: 'diodes-transistors' },
    ] },
  ],
  system: [
    'A semiconductor is a material, and materials become useful in layers. Follow silicon from sand to a phone.',
    { type: 'mermaid', label: 'Sand is purified to silicon, grown into a crystal, sliced into wafers, doped and patterned into transistors, wired into chips, and fitted to a circuit board.', caption: 'Each arrow is an industry of its own. Purity comes first, because a stray atom in a billion can matter when you are adding one in a million on purpose.', code: `flowchart LR
  A["Quartz sand"] --> B["Pure silicon"]
  B --> C["Single crystal"]
  C --> D["Thin wafer"]
  D --> E["Doped regions<br/>become transistors"]
  E --> F["Metal layers<br/>join them up"]
  F --> G["Chip on a board"]` },
    'From here, the path through this platform is direct. Two junctions and a gate make a [[transistor]]. A few transistors make a [[logic-gate]]. Gates make adders and memory, and those make a processor.',
  ],
  security: [
    { type: 'concepts', items: [
      { name: 'Heat', body: 'Hot silicon leaks more, leaking makes heat, and the two can chase each other until the part is destroyed. Designers call it thermal runaway, and prevent it with heatsinks and temperature limits.' },
      { name: 'Static and overvoltage', body: 'A strong enough field breaks a junction or punches through the thin glass on a chip. Protection diodes at every pin lead the excess away.' },
      { name: 'Light', body: 'Light frees electrons, so a bare chip can misbehave under a bright flash. Packages are dark for a reason, and security chips add light sensors to notice when they have been opened.' },
    ] },
    ...technically('Hardware makers also worry about the supply chain. A chip’s doping cannot be seen under an ordinary microscope, so checking that silicon was made as designed takes special techniques. Trusted manufacturing and electrical testing are the practical defences.'),
  ],
  takeaways: [
    'A semiconductor conducts only as much as you arrange for it to.',
    'Pure silicon has almost no free charge, because every outer electron is busy in a bond.',
    'Doping swaps a tiny fraction of the atoms: phosphorus adds free electrons (n-type), and boron adds holes (p-type).',
    'Where p meets n, an empty zone forms that lets current through in one direction only.',
    'That junction is the basis of diodes, LEDs, solar cells, camera sensors and transistors.',
  ],
  check: { questions: [
    ask('pure', 'choice', 'Why does pure silicon conduct so poorly at room temperature?',
      wrong('It has no electrons', 'It has plenty, fourteen in every atom. They are just not free to move.'),
      right('Almost all of its outer electrons are held in bonds', 'With every seat taken, there is almost nothing free to drift when you push.'),
      wrong('Its atoms are too far apart', 'They are packed tightly. The spacing is not the obstacle.')),
    ask('neutral', 'choice', 'What is the overall charge of a piece of n-type silicon?',
      wrong('Negative, because it has extra electrons', 'Each phosphorus atom brings an extra electron and an extra positive charge in its nucleus. They cancel.'),
      right('Neutral', 'Doping adds charge that can move. It does not add charge overall.'),
      wrong('Positive', 'Nothing has taken electrons away from the piece as a whole.')),
    ask('direction', 'scenario', 'A small device is damaged whenever someone puts the battery in backwards. Which part would protect it?',
      wrong('A resistor', 'It would limit the current a little, but would still let it flow the wrong way.'),
      right('A diode in line with the battery', 'It conducts one way only. With the battery reversed, its empty zone widens and nothing flows.'),
      wrong('A thicker wire', 'That makes it easier for damaging current to flow.')),
    ponder('hole', 'concept', 'Explain what a hole is to someone who has never heard of one.', 'It is a missing electron in a crystal where every electron has its own place. A neighbour can move into the gap, which leaves a gap where the neighbour was. Watching from a distance, you see the gap travelling. Since it marks a place that lacks negative charge, it behaves as if it were positive.'),
    ponder('hot', 'practice', 'Your phone feels warm and slows down during a long video call. Use this lesson to suggest why slowing down helps.', 'More heat frees more electrons in the silicon, so more current leaks where it should not, and that makes more heat. Slowing down means fewer switches each second and less power, so the chip cools and stays in control of its transistors.'),
  ] },
  related: [
    { label: 'Smartwatch', to: '/how-things-work/smartwatch?part=heart', why: 'See an LED and a light detector working as a pair.' },
    { label: 'Chip fabrication', to: '/explore/emerging/chip-fabrication', why: 'The outline of how doped regions are drawn on a wafer.' },
  ],
  references: [
    cite('siliconBands', 'Silicon’s band gap and the number of free electrons in pure silicon.'),
    cite('siliconBasic', 'The number of atoms in a cubic centimetre of silicon.'),
  ],
} satisfies Lesson
