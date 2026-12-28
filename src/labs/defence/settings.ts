/** Who may do what: files, services, settings, zones and an invented cloud account. */

/* ---- Linux permissions ---- */
export const people: Record<string, string[]> = { root: ['root'], manager: ['manager', 'office', 'staff'], baker: ['baker', 'staff'], shop: ['shop'] }
export const peopleNames: Record<string, string> = { root: 'root, the administrator', manager: 'manager, in office and staff', baker: 'baker, in staff', shop: 'shop, the web service' }
export interface Path { path: string; folder?: true; owner: string; group: string; mode: number; key?: 'scripts' | 'office' | 'payroll' }
export const paths: Path[] = [
  { path: '/srv/shop', folder: true, owner: 'root', group: 'staff', mode: 0o755 }, { path: '/srv/shop/prices.csv', owner: 'root', group: 'staff', mode: 0o664 },
  { path: '/srv/office', folder: true, owner: 'manager', group: 'office', mode: 0o755, key: 'office' }, { path: '/srv/office/payroll.csv', owner: 'manager', group: 'office', mode: 0o644, key: 'payroll' },
  { path: '/srv/scripts', folder: true, owner: 'root', group: 'staff', mode: 0o775, key: 'scripts' }, { path: '/srv/scripts/nightly.sh', owner: 'root', group: 'root', mode: 0o755 },
]
export const readMode = (t: string) => (/^[0-7]{3}$/.test(t.trim()) ? parseInt(t.trim(), 8) : undefined)
export const letters = (mode: number, folder?: boolean) => `${folder ? 'd' : '-'}${[6, 3, 0].map((s) => 'rwx'.split('').map((c, i) => ((mode >> s) & (4 >> i) ? c : '-')).join('')).join('')}`
export type Do = 'read' | 'write' | 'run' | 'replace'
export type Modes = Partial<Record<'scripts' | 'office' | 'payroll', number>>
const modeOf = (p: Path, m: Modes) => (p.key && m[p.key]) ?? p.mode
/** The kernel takes the first group that fits: owner, then group, then all others. It does not add them up. */
export function rights(user: string, p: Path, m: Modes) {
  const mode = modeOf(p, m), who = p.owner === user ? 'owner' : people[user].includes(p.group) ? 'group' : 'others'
  return { who, bits: (mode >> { owner: 6, group: 3, others: 0 }[who]) & 7, mode }
}
export function may(user: string, path: string, what: Do, m: Modes): { ok: boolean; why: string } {
  const p = paths.find((x) => x.path === path)!, parent = paths.find((x) => x.folder && path.startsWith(`${x.path}/`))
  if (user === 'root') return what === 'run' && !p.folder && !(modeOf(p, m) & 0o111) ? { ok: false, why: 'Even root cannot start a file on which nobody has the right x.' } : { ok: true, why: 'For root, the kernel skips these checks.' }
  if (parent) { const r = rights(user, parent, m); if (!(r.bits & 1)) return { ok: false, why: `The folder ${parent.path} stops ${user}: ${r.who} have no x there, so nobody gets as far as the file.` }
    if (what === 'replace') return r.bits & 2 ? { ok: true, why: `${user} counts as ${r.who} in ${parent.path}, and may write there. Whoever may write in a folder can delete a file and put another one in its place, whatever the file itself allows.` } : { ok: false, why: `${user} counts as ${r.who} in ${parent.path}, and has no w there.` } }
  else if (what === 'replace') return { ok: false, why: 'The folder above belongs to root, and nobody else may write in it.' }
  const r = rights(user, p, m), need = { read: 4, write: 2, run: 1 }[what]
  return { ok: !!(r.bits & need), why: `${user} counts as ${r.who === 'owner' ? 'the owner' : r.who === 'group' ? `a member of the group ${p.group}` : 'one of the others'}, with ${letters(r.bits << 6).slice(1, 4)}.${r.who === 'owner' && !(r.bits & need) ? ' The rights of the group do not help an owner.' : ''}` }
}
export function fileFindings(m: Modes) {
  const list: string[] = [], who = ['baker', 'shop']
  for (const u of ['manager', 'baker', 'shop']) if (may(u, '/srv/scripts/nightly.sh', 'replace', m).ok) list.push(`${u} can put another file in the place of nightly.sh, and root starts it at 2 in the morning.`)
  for (const u of who) if (may(u, '/srv/office/payroll.csv', 'read', m).ok) list.push(`${u} can read the payroll.`)
  const broken: string[] = []
  if (!may('manager', '/srv/office/payroll.csv', 'write', m).ok) broken.push('The manager can no longer write the payroll.')
  if (!may('manager', '/srv/office/payroll.csv', 'read', m).ok) broken.push('The manager can no longer read the payroll.')
  return { list, broken }
}

/* ---- A service and the kernel ---- */
export interface ServiceSetup { user: 'root' | 'own'; port: '80' | '8080'; bind: boolean; readOnly: boolean; tmp: boolean; filter: boolean; noNew: boolean }
export interface Ask { ask: string; call: string; ok: boolean; by: string }
export function service(v: ServiceSetup) {
  const root = v.user === 'root', low = v.port === '80'
  const needs: Ask[] = [
    { ask: `Listen on port ${v.port}`, call: 'bind', ok: root || !low || v.bind, by: !low ? 'Ports from 1024 are free for everybody.' : root ? 'root may use every port.' : v.bind ? 'The capability CAP_NET_BIND_SERVICE allows it.' : 'Ports below 1024 need root, or one capability.' },
    { ask: 'Read its settings', call: 'openat', ok: true, by: 'The file may be read by the service.' },
    { ask: 'Write a label to /var/lib/labels', call: 'openat', ok: true, by: v.readOnly ? 'This one folder stays writable. The rest is read-only.' : 'The folder belongs to the service.' },
    { ask: 'Send the label to the printer', call: 'connect', ok: true, by: 'An ordinary connection to the inside.' },
  ]
  // What somebody could do who has taken over the service. Each protection closes some of it.
  const harm: Ask[] = [
    { ask: 'Change a program in /usr/bin', call: 'openat', ok: root && !(v.readOnly && v.filter), by: v.readOnly ? (root && !v.filter ? 'Mounted read-only, but root can undo that as long as it may call mount.' : 'The system is mounted read-only for this service.') : root ? 'root may write anywhere.' : 'The files belong to root.' },
    { ask: 'Read the password hashes in /etc/shadow', call: 'openat', ok: root, by: root ? 'root may read it.' : 'Only root may read it.' },
    { ask: 'Load a module into the kernel', call: 'finit_module', ok: root && !v.filter, by: v.filter ? 'seccomp refuses the call.' : root ? 'root may do it.' : 'It needs the capability CAP_SYS_MODULE.' },
    { ask: 'Read files that other services keep in /tmp', call: 'openat', ok: !v.tmp, by: v.tmp ? 'The service has a /tmp of its own.' : root ? 'root sees everything there.' : 'Many files there can be read by everybody, unless their owner took care.' },
    { ask: 'Get more rights through a setuid program', call: 'execve', ok: !root && !v.noNew, by: root ? 'It has them already.' : v.noNew ? 'no_new_privs is set: a started program never gets more.' : 'Possible, if one of these programs has a flaw.' },
    { ask: 'Trace another process', call: 'ptrace', ok: root && !v.filter, by: v.filter ? 'seccomp refuses the call.' : root ? 'root may do it.' : 'Processes of others are out of reach.' },
    { ask: 'Send its own data elsewhere', call: 'connect', ok: true, by: 'It has to talk to the printer, so it may connect. A firewall rule helps here, and no setting of this list.' },
  ]
  return { needs, harm, works: needs.every((x) => x.ok), open: harm.filter((x) => x.ok).length }
}

/* ---- Three careless files ---- */
export interface CarelessSetup { rootLogin: 'yes' | 'prohibit-password' | 'no'; passwords: boolean; key: boolean; https: boolean; listing: boolean; csp: boolean; user: 'root' | '10001'; privileged: boolean; socket: boolean; db: 'all' | 'local' }
export interface Finding { at: 'ssh' | 'web' | 'container'; level: 'high' | 'medium'; text: string; repair: string }
export function careless(v: CarelessSetup) {
  const f: Finding[] = [], add = (at: Finding['at'], level: Finding['level'], bad: boolean, text: string, repair: string) => { if (bad) f.push({ at, level, text, repair }) }
  add('ssh', 'high', v.rootLogin === 'yes', 'Everybody may try to sign in as root, whose name is known everywhere.', 'PermitRootLogin no, and an account of one’s own with sudo.')
  add('ssh', 'high', v.passwords, 'Passwords are accepted, so programs can guess them day and night.', 'Keys only: PasswordAuthentication no, and KbdInteractiveAuthentication no. Install the key first, and test it.')
  add('web', 'medium', v.listing, 'A folder without a start page shows all its files, also the forgotten ones.', 'autoindex off.')
  add('web', 'medium', !v.csp, 'The page does not say which scripts may run. A smuggled script would.', 'A Content-Security-Policy, first only reporting.')
  add('web', 'high', !v.https, 'Sign-ins cross the network in readable form.', 'Send every visitor to HTTPS.')
  add('container', 'high', v.privileged, 'A privileged container has nearly all rights of the machine.', 'Remove privileged. Add single capabilities if something is missing.')
  add('container', 'high', v.socket, 'Whoever reaches the socket of the container engine can start containers with any rights.', 'Do not mount it.')
  add('container', 'medium', v.user === 'root', 'The program runs as root inside the container.', 'A user with a number of its own.')
  add('container', 'high', v.db === 'all', 'The database listens on every address of the machine.', '127.0.0.1, or a network that only the shop shares.')
  const locked = !v.passwords && !v.key && v.rootLogin !== 'yes' || (!v.passwords && !v.key)
  return { findings: f, locked, works: !locked, files: {
    ssh: `# /etc/ssh/sshd_config\nPort 22\nPermitRootLogin ${v.rootLogin}\nPasswordAuthentication ${v.passwords ? 'yes' : 'no'}\nKbdInteractiveAuthentication ${v.passwords ? 'yes' : 'no'}\nPubkeyAuthentication yes\nMaxAuthTries 3`,
    web: `# web server, shop.northwind.example\nserver {\n    listen ${v.https ? '443 ssl' : '80'};\n    root /srv/shop;\n    autoindex ${v.listing ? 'on' : 'off'};\n    server_tokens off;${v.csp ? "\n    add_header Content-Security-Policy \"default-src 'self'\";" : ''}\n}`,
    container: `# compose.yaml\nservices:\n  shop:\n    image: northwind/shop:4.2\n    user: "${v.user === 'root' ? '0' : v.user}"${v.privileged ? '\n    privileged: true' : ''}\n    volumes:\n      - ./data:/data${v.socket ? '\n      - /var/run/docker.sock:/var/run/docker.sock' : ''}\n  database:\n    image: postgres:17\n    ports:\n      - "${v.db === 'all' ? '5432:5432' : '127.0.0.1:5432:5432'}"`,
  } }
}

/* ---- Zones of a company ---- */
export type ZoneId = 'internet' | 'dmz' | 'office' | 'servers' | 'ovens' | 'backup'
export const zones: Record<ZoneId, string> = { internet: 'Internet', dmz: 'Web shop (DMZ)', office: 'Office computers', servers: 'Servers', ovens: 'Ovens and cameras', backup: 'Backup' }
export interface Arrow { id: string; from: ZoneId; to: ZoneId; what: string; needed: boolean; why: string }
export const arrows: Arrow[] = [
  { id: 'a1', from: 'internet', to: 'dmz', what: 'customers open the shop, 443', needed: true, why: 'Without it there is no shop.' },
  { id: 'a2', from: 'dmz', to: 'servers', what: 'the shop asks for orders, one port', needed: true, why: 'The shop needs this one service, and nothing else there.' },
  { id: 'a3', from: 'office', to: 'servers', what: 'staff use files and orders', needed: true, why: 'This is their work.' },
  { id: 'a4', from: 'backup', to: 'servers', what: 'the backup fetches its copies', needed: true, why: 'The backup pulls. Then no server needs a way to the copies.' },
  { id: 'a5', from: 'servers', to: 'backup', what: 'servers write their backups', needed: false, why: 'Whoever takes over a server would reach the copies too. That is what ransomware looks for.' },
  { id: 'a6', from: 'internet', to: 'office', what: 'remote desktop from home', needed: false, why: 'Remote work goes through a VPN with a second factor, not through an open door.' },
  { id: 'a7', from: 'ovens', to: 'office', what: 'ovens reach every computer', needed: false, why: 'Nobody needs it. Ovens get no updates for years.' },
  { id: 'a8', from: 'servers', to: 'ovens', what: 'the control reads temperatures', needed: true, why: 'It asks the ovens, and not the other way round.' },
  { id: 'a9', from: 'ovens', to: 'internet', what: 'ovens reach their maker', needed: false, why: 'Updates can be fetched by the control, and checked there.' },
  { id: 'a10', from: 'office', to: 'internet', what: 'staff use the web, through a filter', needed: true, why: 'They need it. It is also the way by which most trouble arrives.' },
]
export function reach(open: string[], start: ZoneId) {
  const seen: ZoneId[] = [start], how: Partial<Record<ZoneId, string>> = {}
  for (const at of seen) for (const a of arrows) if (open.includes(a.id) && a.from === at && a.to !== 'internet' && !seen.includes(a.to)) { seen.push(a.to); how[a.to] = a.id }
  const missing = arrows.filter((a) => a.needed && !open.includes(a.id)), extra = arrows.filter((a) => !a.needed && open.includes(a.id))
  return { reached: seen.slice(1), how, missing, extra }
}

/* ---- An invented cloud account ---- */
export interface CloudSetup { invoices: boolean; pictures: boolean; db: boolean; mfa: boolean; key: 'file' | 'role'; rights: 'all' | 'needed'; log: boolean; backup: 'same' | 'apart'; crypt: boolean }
export function cloud(v: CloudSetup) {
  const f: { level: 'critical' | 'high' | 'medium'; text: string; why: string }[] = [], add = (bad: boolean, level: 'critical' | 'high' | 'medium', text: string, why: string) => { if (bad) f.push({ level, text, why }) }
  add(v.invoices, 'critical', 'The storage “invoices” can be read by everybody.', 'Names of such storages can be guessed, and there are programs that try them.')
  add(v.db, 'critical', 'The database accepts connections from the whole internet.', 'Allow only the network in which the shop runs.')
  add(!v.mfa, 'critical', 'The administrator signs in with a password only.', 'One stolen password would be the whole company.')
  add(v.key === 'file', 'high', 'The shop uses a key that never expires, kept in a file.', 'A role gives the program a key that expires after a short time, often an hour. A copy of it is soon worthless.')
  add(v.rights === 'all', 'high', 'The shop may do everything in the account.', 'It has to read pictures and write orders. A flaw in the shop would be a flaw in everything.')
  add(!v.log, 'high', 'Nobody writes down who changed what.', 'After an incident there would be nothing to read.')
  add(v.backup === 'same', 'high', 'The backup lies in the same account, and may be deleted.', 'Whoever takes over the account takes the copies too.')
  add(!v.crypt, 'medium', 'Connections without encryption are accepted.', 'Refuse them. Every client can do better today.')
  const shop = v.pictures, orders = true
  const text = `storage "pictures"   public_read = ${v.pictures}\nstorage "invoices"   public_read = ${v.invoices}\n                     require_tls = ${v.crypt}\ndatabase "orders"    allow_from  = ${v.db ? '0.0.0.0/0' : 'network "shop"'}\nadministrator        second_factor = ${v.mfa}\nprogram "shop"       identity = ${v.key === 'file' ? 'key in /srv/shop/.env' : 'role "shop"'}\n                     allow = ${v.rights === 'all' ? '["*"]' : '["read pictures", "write orders"]'}\naudit_log            enabled = ${v.log}\nbackup               account = ${v.backup === 'same' ? 'this one' : '"northwind-backup", locked for 30 days'}`
  return { findings: f, shop, orders, text }
}
