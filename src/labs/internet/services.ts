/** Tunnels, load balancers and data centre networks, each as one small calculation. */

export interface VpnSetup { tunnel: 'none' | 'full' | 'split'; site: 'web' | 'plain' | 'office'; names: 'inside' | 'outside'; broken: boolean; guard: boolean }
export interface View { who: string; source: string; target: string; name: string; content: string; sees: 'much' | 'some' | 'little' }
const HOME = '192.0.2.44', GATE = '198.51.100.9', targets = { web: ['203.0.113.80', 'www.example.com'], plain: ['203.0.113.81', 'old.example.com'], office: ['10.20.0.5', 'files.example.net'] } as const
export function vpn({ tunnel, site, names, broken, guard }: VpnSetup) {
  const [address, name] = targets[site], up = tunnel !== 'none' && !broken
  // A split tunnel carries only what is for the office.
  const wanted = tunnel === 'full' || (tunnel === 'split' && site === 'office'), inside = up && wanted
  const blocked = tunnel === 'full' && broken && guard
  const reached = !blocked && (site !== 'office' || inside), readable = site === 'plain' || site === 'office'
  const nameInside = up && names === 'inside', nameSeen = !blocked && !nameInside
  const cafe: View = { who: 'The café, and its provider', source: 'your laptop', target: blocked ? 'nothing leaves' : inside ? `${GATE}, the VPN` : reached ? address : 'nobody answers', name: blocked ? 'none' : nameSeen ? name : inside ? 'hidden' : site === 'web' ? 'often visible in the handshake' : name, content: blocked ? 'nothing' : inside ? 'encrypted by the VPN' : site === 'web' ? 'encrypted by TLS' : reached ? 'everything' : 'nothing', sees: blocked ? 'little' : inside ? (nameSeen ? 'some' : 'little') : readable && reached ? 'much' : 'some' }
  const gate: View = { who: 'Whoever runs the VPN', source: tunnel === 'none' ? 'not involved' : HOME, target: inside ? address : 'nothing of this', name: inside || nameInside ? name : 'none', content: !inside ? 'nothing' : site === 'web' ? 'encrypted by TLS' : 'everything', sees: !inside ? 'little' : site === 'web' ? 'some' : 'much' }
  const end: View = { who: site === 'office' ? 'The office server' : 'The website', source: !reached ? 'no request' : inside ? (site === 'office' ? '10.99.0.7, your address in the tunnel' : GATE) : HOME, target: reached ? 'itself' : 'none', name: reached ? name : 'none', content: reached ? 'your request, and who you are if you sign in' : 'nothing', sees: reached ? 'much' : 'little' }
  const leak = tunnel === 'full' && !blocked && (!inside || nameSeen)
  return { views: [cafe, gate, end], inside, reached, blocked, leak, nameSeen, protectedFromCafe: inside && !nameSeen, layers: inside ? ['Ethernet or Wi-Fi, to the access point', `IP, ${HOME} to ${GATE}`, 'UDP and the VPN header', `encrypted: IP, 10.99.0.7 to ${address}`, `encrypted: TCP${site === 'web' ? ', TLS' : ''} and the request`] : reached ? ['Ethernet or Wi-Fi, to the access point', `IP, ${HOME} to ${address}`, `TCP${site === 'web' ? ', and TLS from here on encrypted' : ''}`, site === 'web' ? 'encrypted: the request' : 'the request, readable'] : [] }
}

export interface BalanceSetup { rule: 'turns' | 'least' | 'client'; every: number; fails: number; retry: boolean; slow: boolean; crash: boolean }
export interface Server { name: string; done: number; errors: number; most: number }
export interface Tick { t: number; errors: number; repaired: number; up: boolean[]; listed: boolean[] }
/** Server B stops after 20 seconds, and is back after 60. */
export const CRASH = 20, BACK = 60, LENGTH = 90, RATE = 10
export function balance({ rule, every, fails, retry, slow, crash }: BalanceSetup) {
  const servers: Server[] = ['A', 'B', 'C'].map((x) => ({ name: x, done: 0, errors: 0, most: 0 })), open: number[][] = [[], [], []], listed = [true, true, true], misses = [0, 0, 0], good = [0, 0, 0]
  const ticks: Tick[] = []
  let turn = 0, errors = 0, repaired = 0, noticed: number | undefined, sum = 0, answered = 0
  for (let step = 0; step < LENGTH * RATE; step++) {
    const t = step / RATE, alive = (i: number) => !(crash && i === 1 && t >= CRASH && t < BACK)
    if (step > 0 && step % (every * RATE) === 0) for (let i = 0; i < 3; i++) {
      if (alive(i)) { misses[i] = 0; if (!listed[i] && ++good[i] >= 2) listed[i] = true } else { good[i] = 0; if (++misses[i] >= fails && listed[i]) { listed[i] = false; if (i === 1) noticed ??= t } }
    }
    for (const list of open) while (list.length && list[0] <= t) list.shift()
    const pick = (not: number[]) => {
      const can = [0, 1, 2].filter((i) => listed[i] && !not.includes(i)); if (!can.length) return -1
      if (rule === 'turns') return can[(not.length ? turn : turn++) % can.length]
      // Twelve visitors take turns. Each is tied to one server, as long as that one is listed.
      if (rule === 'client') { const k = step % 12, home = k % 3; return can.includes(home) ? home : can[k % can.length] }
      return can.reduce((a, b) => (open[b].length < open[a].length || (open[b].length === open[a].length && servers[b].done < servers[a].done) ? b : a))
    }
    let i = pick([]), wrong = 0, mended = 0
    if (i >= 0 && !alive(i)) { servers[i].errors++; if (retry) { const other = pick([i]); if (other >= 0 && alive(other)) { mended = 1; i = other } else { wrong = 1; i = -1 } } else { wrong = 1; i = -1 } } else if (i < 0) wrong = 1
    if (i >= 0) {
      // Each server works on four requests at once. A fifth has to wait.
      const time = slow && i === 2 ? 0.8 : 0.2, ahead = open[i].length, from = ahead < 4 ? t : open[i][ahead - 4]
      open[i].push(from + time); open[i].sort((a, b) => a - b); servers[i].done++; servers[i].most = Math.max(servers[i].most, open[i].length); sum += from + time - t; answered++
    }
    errors += wrong; repaired += mended
    if (step % RATE === 0) ticks.push({ t, errors: wrong, repaired: mended, up: [0, 1, 2].map(alive), listed: [...listed] }); else { const last = ticks[ticks.length - 1]; last.errors += wrong; last.repaired += mended }
  }
  return { servers, ticks, errors, repaired, total: LENGTH * RATE, noticed: noticed === undefined ? undefined : noticed - CRASH, wait: sum / Math.max(1, answered) }
}

export interface FabricSetup { leaves: number; spines: number; servers: number; port: number; uplink: number; deadSpines: number; deadLeaf: boolean; twoLeaves: boolean }
export function fabric({ leaves, spines, servers, port, uplink, deadSpines, deadLeaf, twoLeaves }: FabricSetup) {
  const alive = Math.max(0, spines - deadSpines), down = servers * port, up = alive * uplink
  const total = leaves * servers, lost = deadLeaf ? (twoLeaves && leaves > 1 ? 0 : servers) : 0
  return { alive, down, up, ratio: up ? down / up : Infinity, before: down / (spines * uplink), cables: leaves * spines, paths: alive, total, lost, reach: alive === 0 ? 0 : total - lost, each: Math.min(port, up / servers), switches: leaves + spines, portsOnSpine: leaves }
}
