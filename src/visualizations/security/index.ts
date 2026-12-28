import { systemScene, tell, type Moment, type SystemState } from '../diagrams/SystemScene'
import { define, type Frame, type SystemPlan, type Visualization } from '../types'
import { boardExplorer } from './board'
import { scenes } from './scenes'
import { stories } from './stories'

const names = ['rom', 'loader', 'kernel', 'apps'] as const
const plan: SystemPlan = {
  groups: [{ name: 'Cannot be changed', box: [12, 60, 186, 250] }, { name: 'Can be updated', box: [214, 60, 640, 250] }],
  nodes: [{ id: 'rom', name: 'First code in the chip', at: [104, 130], size: [150, 70], tone: 'mint' }, { id: 'key', name: 'Key of the maker', at: [104, 254], size: [150, 62], tone: 'amber', note: 'public part' }, { id: 'loader', name: 'Bootloader', at: [312, 190], size: [146, 74], tone: 'violet' }, { id: 'kernel', name: 'Operating system', at: [532, 190], size: [146, 74], tone: 'violet' }, { id: 'apps', name: 'Programs', at: [752, 190], size: [146, 74], tone: 'violet' }],
  connections: [{ from: 'key', to: 'rom', tone: 'amber' }, { from: 'rom', to: 'loader', path: 'M179 130L206 130L206 190L239 190' }, { from: 'loader', to: 'kernel' }, { from: 'kernel', to: 'apps' }],
}
type Target = 'none' | 'loader' | 'kernel' | 'old'
/** Each stage checks the next one before it hands over. `checks` switches the checking on. */
export function chain(target: Target, checks: boolean): Frame<SystemState>[] {
  const what = { rom: 'first code', loader: 'bootloader', kernel: 'operating system', apps: 'programs' }, moments: Moment[] = [{ text: 'Power on. The processor always begins with code that was fixed into the chip at the factory. Nobody can change it, so everything else can be built on it.', at: ['rom', 'key'], flows: ['amber key>rom: key'], values: { rom: 'running' } }]
  const state = (id: string) => (target === id ? 'changed by someone' : target === 'old' && id === 'kernel' ? 'genuine, but old' : 'genuine')
  for (let n = 1; n < names.length; n++) {
    const id = names[n], before = names[n - 1], bad = target === id, old = target === 'old' && id === 'kernel'
    if (checks) {
      moments.push({ text: `The ${what[before]} works out the fingerprint of the ${what[id]}, and compares it with the signature of the maker.`, flows: [`amber ${before}>${id}: check`], values: { [id]: 'being checked' } })
      if (bad) { moments.push({ text: `They do not match. Someone has changed the ${what[id]}, and nobody but the maker can sign it again. The device stops here, or starts a rescue system.`, at: [id, before], flows: [`rose ${before}>x${id}: stop`], values: { [id]: 'refused' } }); return tell(moments) }
      if (old) { moments.push({ text: 'The signature is right, but this is an old version with a known gap. The chip keeps a counter that can only go up, and the version is below it. Refused as well.', at: [id, before], flows: [`rose ${before}>x${id}: too old`], values: { [id]: 'refused, too old' } }); return tell(moments) }
      moments.push({ text: `They match. The ${what[id]} ${id === 'apps' ? 'are' : 'is'} genuine, and may start.`, flows: [`mint ${before}>${id}: start`], values: { [id]: 'running' } })
    } else moments.push({ text: bad ? `Nobody looks. The changed ${what[id]} starts, and from now on controls everything that comes after it.` : old ? 'Nobody looks at the version either. The old gap is open again.' : moments.length > 1 && (target === 'loader' || target === 'kernel') && names.indexOf(target as 'loader') < n ? `The ${what[id]} ${id === 'apps' ? 'start' : 'starts'}, on top of something that cannot be trusted.` : `The ${what[id]} ${id === 'apps' ? 'start' : 'starts'}.`, flows: [`${bad || old ? 'rose' : 'mint'} ${before}>${id}: start`], values: { [id]: bad || old ? `running, ${state(id)}` : 'running' } })
  }
  moments.push(checks ? { text: 'Everything that runs was checked by something that had been checked before. That is a chain of trust.', at: [...names] } : { text: target === 'none' ? 'All went well this time. But nobody would have noticed if it had not.' : target === 'old' ? 'The device looks as it always does, but the known gap is open again.' : 'The device looks as it always does. An antivirus program would not help, because it runs on top of the changed part.', at: [...names] })
  return tell(moments)
}
const secureBoot = define<SystemState>({
  id: 'secure-boot-chain', size: [866, 340], Scene: systemScene(plan),
  look: 'A device starting up, stage by stage. Each stage is software that the one before it has to load.',
  together: 'The first stage cannot be changed. It checks the second, the second checks the third, and so on. If one link was tampered with, the check before it fails, and the start stops.',
  change: ['Change a stage, and see where the start stops.', 'Switch the checks off: the changed software simply runs.', 'An old but genuine version is a danger too. A counter in the chip catches it.'],
  limits: 'This explains the protection, with made-up software. Real chains have more stages, and the maker’s secret key is kept in special hardware. The checks prove that software is unchanged, not that it is free of errors.',
  parameters: [{ key: 'target', name: 'Someone has changed', type: 'choice', value: 'none', options: [['none', 'Nothing'], ['loader', 'The bootloader'], ['kernel', 'The operating system'], ['old', 'Put back an old version']] }, { key: 'checks', name: 'Check every stage', type: 'switch', value: true }],
  model: { kind: 'frames', frames: (p) => chain(p.target as Target, p.checks as boolean), pace: 2500 },
  legend: [{ tone: 'amber', mark: 'dot', text: 'Check' }, { tone: 'mint', mark: 'dot', text: 'Genuine, may start' }, { tone: 'rose', mark: 'dot', text: 'Refused, or changed' }],
  components: [
    { id: 'rom', name: 'First code', purpose: 'The beginning of all trust.', how: 'It is part of the chip itself. It is kept short, because an error in it can never be repaired.', term: 'root-of-trust', topic: 'root-of-trust' },
    { id: 'key', name: 'Key of the maker', purpose: 'Tells genuine from false.', how: 'Only the public half, or its fingerprint, is in the chip. With it you can check a signature, but not make one.', topic: 'cryptography-basics', security: 'The secret half never leaves the maker. If it is stolen, the whole chain is worthless.' },
    { id: 'loader', name: 'Bootloader', purpose: 'Prepares memory, and fetches the operating system.', how: 'It can be updated, so it has to be checked.', term: 'bootloader', topic: 'bootloaders' },
    { id: 'kernel', name: 'Operating system', purpose: 'Controls the whole device.', how: 'It checks programs in turn, or lets the user decide.', term: 'kernel', topic: 'secure-boot', fails: 'Interrupted updates are caught as well. Good devices keep the last working version ready.' },
    { id: 'apps', name: 'Programs', purpose: 'What you actually use.', how: 'They can only be as trustworthy as everything below them.', topic: 'firmware-security' },
  ],
  steps: [
    { title: 'One checks the next', text: 'Every stage proves that the next one is genuine before it lets it run.', frames: [0, -1] },
    { title: 'Tampered with', text: 'Someone has changed the operating system. Its fingerprint no longer fits the signature, and the start stops there.', set: { target: 'kernel' }, frames: [0, -1] },
    { title: 'Without checks', text: 'The same change, and nobody notices. That is why the beginning of the chain matters so much.', set: { target: 'kernel', checks: false }, frames: [0, -1] },
    { title: 'Old and genuine', text: 'An attacker might bring back an old version with a known gap. Its signature is right, so a version counter is needed as well.', set: { target: 'old' }, frames: [0, -1], offer: ['target', 'checks'] },
  ],
})
export const visualizations: Visualization[] = [secureBoot, ...stories, ...scenes, boardExplorer]
