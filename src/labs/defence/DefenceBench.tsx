import { useEffect, useMemo, type CSSProperties, type ReactNode } from 'react'
import { Check, X } from 'lucide-react'
import { Readout, type BenchProps } from '../engine/Bench'
import { SceneFrame } from '../engine/SceneFrame'
import type { Settings, Value } from '../engine/types'
import { withDefaults } from '../wireless/scenes'
import { contents, dump, files, fingerprints, image, instructions, jobs, kindOf, program, scan, strangers, strings, type Fingerprint } from './files'
import { alarms, clock, conversations, eventIds, failures, filterLog, filterPackets, hosts, machines, securityLog, signInTypes, sourceNames, STRANGER, timeline, type SourceId } from './logs'
import { carelessOf, cipherOf, cloudOf, flip, getScene, listOf, modesOf, scenes, serviceOf, surprise, treeOf } from './scenes'
import { arrows, fileFindings, letters, may, paths, reach, zones, type Ask, type Do, type ZoneId } from './settings'
import { assessment, BUDGET, certificates, checks, daysLeft, judge, links, lookalike, measures, modelled, ordered, packs, RANGE, SITE, targets, TODAY, verdicts } from './trust'
import b from '../engine/bench.module.css'
import s from '../internet/internet.module.css'
import own from './defence.module.css'

type Set = (key: string, value: Value) => void
const Verdict = ({ ok, children }: { ok?: boolean; children: ReactNode }) => <p className={s.verdict} data-ok={ok} role="status">{children}</p>
const Text = ({ title, children }: { title: string; children: string }) => <div className={s.message}><h3>{title}</h3><pre tabIndex={0}>{children}</pre></div>
const Table = ({ head, children }: { head: string[]; children: ReactNode }) => <div className={s.scroll} tabIndex={0}><table className={s.table}><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
/** A line that can be marked. Its state is said in words as well. */
const Mark = ({ on, words, onClick, children }: { on: boolean; words: [on: string, off: string]; onClick: () => void; children: ReactNode }) => <button type="button" className={own.mark} aria-pressed={on} onClick={onClick}><span aria-hidden>{on ? <Check size={15} strokeWidth={2.5} /> : null}</span><span>{children}</span><em>{on ? words[0] : words[1]}</em></button>
const Asks = ({ title, list, good }: { title: string; list: Ask[]; good: boolean }) => <div className={s.message}><h3>{title}</h3><ol className={s.checks}>{list.map((x) => <li key={x.ask} data-state={x.ok === good ? 'good' : 'bad'}><span aria-hidden>{x.ok ? <Check size={15} strokeWidth={2.5} /> : <X size={15} strokeWidth={2.5} />}</span><div><strong>{x.ask}: {x.ok ? 'allowed' : 'refused'}</strong><p>{x.by}</p></div></li>)}</ol></div>
const Findings = ({ list }: { list: { level: string; text: string; repair: string }[] }) => <ul className={own.findings}>{list.map((f) => <li key={f.text} data-level={f.level}><em>{f.level}</em><div><strong>{f.text}</strong><p>{f.repair}</p></div></li>)}</ul>
const group = (hex: string) => hex.replace(/(.{8})(?=.)/g, '$1 ')
/** Digits that differ from those of another fingerprint stand out. */
const Differ = ({ a, b: other }: { a: string; b: string }) => <code className={own.digits}>{[...a].map((x, i) => (x === other[i] ? x : <b key={i}>{x}</b>))}</code>

const views: Record<string, (v: Settings, set: Set) => ReactNode> = {
  hashes: (v, set) => {
    const r = fingerprints(v.how as Fingerprint, v.list as 'beside' | 'signed', String(v.added), String(v.file)), marked = listOf(v.marks), on = r.rows.find((x) => x.name === v.file)!
    return <>
      <Table head={['File', 'Fingerprint of the file', 'Fingerprint in the list', '']}>{r.rows.map((x) => <tr key={x.name}><th scope="row">{x.name}</th><td><code>{x.found.slice(0, 12)}{x.found.length > 12 && '…'}</code></td><td><code>{x.expected.slice(0, 12)}{x.expected.length > 12 && '…'}</code></td><td>{x.same ? 'the same' : <strong className={own.bad}>different</strong>}</td></tr>)}</Table>
      <div className={s.two}><Text title={on.name}>{on.text}</Text><div className={s.message}><h3>Its fingerprint{String(v.added) && ', with your change'}</h3><Differ a={r.after} b={r.plain} />{String(v.added) ? <p className={b.note}>{r.changed} of {r.of} bits have changed, {Math.round((r.changed / r.of) * 100)}%. The digits that differ are marked.</p> : <p className={b.note}>Add one letter in the settings, and look at it again.</p>}</div></div>
      <div className={own.marks} role="group" aria-label="Which files would you not trust?"><h3>Which files would you not trust?</h3>{files.map((f) => <Mark key={f.name} on={marked.includes(f.name)} words={['not trusted', 'trusted']} onClick={() => set('marks', flip(v.marks, f.name))}>{f.name}</Mark>)}</div>
      <Verdict ok={r.rows.every((x) => x.same)}>{v.list === 'beside' ? 'This list lies next to the files, on the same website. Whoever can replace a file there can replace the list as well.' : 'This list came by another way, and its signature fits. Nobody could change it together with the files.'}</Verdict>
    </>
  },
  cipher: (v) => {
    const r = cipherOf(v), done = jobs.filter((j) => v[`job-${j.id}`] !== '?')
    return <>
      <div className={s.two}><Text title="Goes in">{String(v.text) || ' '}</Text><div className={s.message}><h3>{v.what === 'encrypt' ? 'Encrypted' : v.what === 'hash' ? 'Hash' : 'Stamp'}</h3><pre tabIndex={0}>{group(r.out) || ' '}</pre></div></div>
      {v.what === 'encrypt' ? <Text title="The receiver opens it, and reads">{String(r.back) || ' '}</Text> : null}
      <Verdict ok={v.what === 'hash' ? undefined : r.fits}>{v.what === 'hash' ? `Always ${r.length} digits, whatever goes in. There is no way back from here, not even for you.` : v.what === 'encrypt' ? (r.fits ? 'The same key opens what it has closed. The text is as long as before, so its length is no secret.' : 'With another key, the result is noise. This cipher does not say “wrong key”. Real programs add a check that does.') : r.fits ? 'The receiver calculates the same stamp. So the text is unchanged, and came from somebody with the key.' : 'The stamps differ. Either the text was changed, or the key is another one.'}</Verdict>
      <Table head={['Job', 'Your tool', '']}>{jobs.map((j) => { const x = v[`job-${j.id}`]; return <tr key={j.id}><th scope="row">{j.task}</th><td>{x === '?' ? 'not decided' : String(x)}</td><td>{x === '?' ? '' : x === j.right ? <><strong className={own.good}>Right.</strong> {j.why}</> : <><strong className={own.bad}>Not this one.</strong> {x === 'hash' && j.id === 'login' ? 'A fast hash lets somebody with a stolen list try billions of words.' : x === 'hash' && j.id === 'order' ? 'Anybody who changes the order can calculate a new hash.' : x === 'encrypt' ? 'Does it have to be readable again? And who has the key?' : 'Who must be able to check it, and who must be able to make it?'}</>}</td></tr> })}</Table>
      <Readout items={[['Length of the text', String(v.text).length], ['Length of the result', `${r.length} digits`], ['Jobs decided', `${done.length} of ${jobs.length}`]]} />
    </>
  },
  certificate: (v) => {
    const c = certificates.find((x) => x.id === v.show)!, n = certificates.indexOf(c) + 1, own1 = v[`v-${c.id}`] as string, list = checks(c)
    return <>
      <div className={own.paper}><h3>Certificate no. {n}</h3><dl>{[['Issued to', c.subject], ['Names in it', c.names.join(', ')], ['Issued by', c.issuer], ['Valid from', c.from], ['Valid to', `${c.to} (${daysLeft(c) < 0 ? `${-daysLeft(c)} days ago` : `${daysLeft(c)} days left`})`], ['Public key', c.key], ['Signature', c.signed], ['May sign others', c.authority ? 'yes' : 'no']].map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl></div>
      <p className={b.note}>You opened https://{SITE}. Today is {TODAY}. The browser trusts Example Trust CA 2.</p>
      {v.help && <div className={s.message}><h3>What a browser checks</h3><ol className={s.checks}>{list.map((x) => <li key={x.id} data-state={x.ok ? 'good' : 'bad'}><span aria-hidden>{x.ok ? <Check size={15} strokeWidth={2.5} /> : <X size={15} strokeWidth={2.5} />}</span><div><strong>{x.name} {x.ok ? 'Yes.' : 'No.'}</strong><p>{x.text}</p></div></li>)}</ol></div>}
      <Verdict ok={own1 === '?' ? undefined : own1 === judge(c)}>{own1 === '?' ? 'Read the fields, and decide in the settings.' : own1 === judge(c) ? `Right: ${verdicts[judge(c)].toLowerCase()}. ${list.find((x) => !x.ok)?.text ?? 'All four questions have a good answer.'}` : 'Not quite. Compare the names with the address, the dates with today, and look at who signed it.'}</Verdict>
      <Table head={['No.', 'Your verdict', '']}>{certificates.map((x, i) => { const y = v[`v-${x.id}`] as string; return <tr key={x.id}><th scope="row">{i + 1}</th><td>{y === '?' ? 'not decided' : verdicts[y as keyof typeof verdicts]}</td><td>{y === '?' ? '' : y === judge(x) ? 'right' : 'look again'}</td></tr> })}</Table>
    </>
  },
  permissions: (v) => {
    const m = modesOf(v), r = may(String(v.user), String(v.path), v.what as Do, m), f = fileFindings(m)
    return <>
      <div className={s.message}><h3>ls -l, as root</h3><pre tabIndex={0}>{paths.map((p) => `${letters((p.key && m[p.key]) ?? p.mode, p.folder)}  ${p.owner.padEnd(8)}${p.group.padEnd(8)}${p.path}`).join('\n')}</pre></div>
      <div className={own.nine} aria-label="How to read the nine letters">{(['owner', 'group', 'others'] as const).map((w, i) => { const p = paths.find((x) => x.path === v.path)!, l = letters((p.key && m[p.key]) ?? p.mode).slice(1 + i * 3, 4 + i * 3); return <div key={w}><strong>{l}</strong><span>{w === 'owner' ? p.owner : w === 'group' ? `group ${p.group}` : 'all others'}</span></div> })}</div>
      <Verdict ok={r.ok}><strong>{r.ok ? 'Allowed.' : 'Refused.'}</strong> {r.why}</Verdict>
      {f.list.length + f.broken.length > 0 ? <Findings list={[...f.list.map((t) => ({ level: 'high', text: t, repair: t.includes('nightly') ? 'Take the w from the group of the folder. The file itself looks fine, which is why this is often missed.' : 'Close the folder or the file for all others.' })), ...f.broken.map((t) => ({ level: 'broken', text: t, repair: 'Too much was taken away.' }))]} /> : <Verdict ok>The payroll belongs to the office, nobody can exchange the script of the night, and everybody can still work.</Verdict>}
      <p className={b.note}>root starts /srv/scripts/nightly.sh every night at 2.</p>
    </>
  },
  service: (v) => {
    const r = serviceOf(v)
    return <>
      <Asks title="What the service has to do" list={r.needs} good />
      <Asks title="What somebody could do who took it over" list={r.harm} good={false} />
      <Verdict ok={r.works && r.open <= 1}>{!r.works ? 'The service does not start: it may not use this port.' : r.open <= 1 ? 'The service does its work, and somebody who took it over would find closed doors. Only the way to the network is left, which it needs.' : `The service works. Somebody who took it over could do ${r.open} of these seven things.`}</Verdict>
      <Text title="The same as a unit file of systemd">{`[Service]\nExecStart=/usr/bin/label-service --port ${v.port}${v.user === 'own' ? '\nUser=labels' : ''}${v.bind ? '\nAmbientCapabilities=CAP_NET_BIND_SERVICE' : ''}${v.readOnly ? '\nProtectSystem=strict\nReadWritePaths=/var/lib/labels' : ''}${v.tmp ? '\nPrivateTmp=yes' : ''}${v.noNew ? '\nNoNewPrivileges=yes' : ''}${v.filter ? '\nSystemCallFilter=@system-service' : ''}`}</Text>
    </>
  },
  winlog: (v) => {
    const list = filterLog(String(v.id), String(v.from)), f = failures()
    return <>
      {v.group ? <Table head={['Failed sign-ins from', 'at', 'Tries', 'Accounts', 'Within']}>{f.map((x) => <tr key={x.from + x.host}><th scope="row">{x.from}</th><td>{x.host}</td><td>{x.tries}</td><td>{x.accounts}</td><td>{x.minutes} min</td></tr>)}</Table> : null}
      <div className={own.log} tabIndex={0} role="region" aria-label="The log"><table className={s.table}><thead><tr>{['Time', 'Event', 'What', 'Account', 'From', 'On'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{list.map((e, i) => <tr key={i}><td>{clock(e.at)}</td><td><code>{e.id}</code></td><td>{e.text}{e.type && <span className="muted">, {signInTypes[e.type]} ({e.type})</span>}</td><td>{e.account}</td><td>{e.from}</td><td>{e.host}</td></tr>)}</tbody></table></div>
      <p className={b.note}>{list.length} of {securityLog.length} entries. {v.id !== 'all' && `${v.id}: ${eventIds[Number(v.id) as keyof typeof eventIds]}.`}</p>
      <Verdict ok={v.holiday === '?' && v.pattern === '?' && v.used === '?' ? undefined : v.holiday === 'forgot' && v.pattern === 'spray' && v.used === 'office3' && v.left === 'account'}>{v.holiday === 'forgot' && v.pattern === 'spray' && v.used === 'office3' && v.left === 'account' ? `This is the whole story. ${STRANGER} tried a common password on every account, twice. One fitted. Then it made an administrator of its own, and cleared the log. You can still read it because a copy goes to another machine at once.` : 'Filter the log, and decide on the four questions in the settings.'}</Verdict>
    </>
  },
  capture: (v) => {
    const list = filterPackets(String(v.proto), String(v.host)), right = v.scanner === '192.168.10.24' && v.names === '192.168.10.23' && v.beat === '192.168.10.31'
    return <>
      {v.pairs ? <Table head={['From', 'To', 'Packets', 'Bytes', 'Different ports', 'Rhythm']}>{conversations(list).map((c) => <tr key={c.from + c.to}><th scope="row">{c.from}{hosts[c.from] && <span className="muted"> {hosts[c.from]}</span>}</th><td>{c.to}{hosts[c.to] && <span className="muted"> {hosts[c.to]}</span>}</td><td>{c.packets}</td><td>{c.bytes.toLocaleString('en')}</td><td>{c.ports || ''}</td><td>{c.even && c.same ? `every ${c.every! < 1 ? c.every!.toFixed(2) : Math.round(c.every!)} s, always the same size` : c.every && c.every < 1 ? `every ${c.every.toFixed(2)} s` : ''}</td></tr>)}</Table>
        : <div className={own.log} tabIndex={0} role="region" aria-label="The recording"><table className={s.table}><thead><tr>{['Second', 'From', 'To', 'Kind', 'What', 'Bytes'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{list.map((p, i) => <tr key={i}><td>{p.t.toFixed(2)}</td><td>{p.from}</td><td>{p.to}</td><td>{p.proto}{p.flag && ` ${p.flag}`}</td><td>{p.info}</td><td>{p.bytes}</td></tr>)}</tbody></table></div>}
      <p className={b.note}>{list.length} of 40 packets.</p>
      <Verdict ok={v.scanner === '?' && v.names === '?' && v.beat === '?' ? undefined : right}>{right ? 'All three are found. None of them proves an attack. The scan may be the exercise of a trainee, and the camera may only ask its maker for news. Now you know whom to ask.' : 'Three computers do something that the others do not. Name them in the settings.'}</Verdict>
    </>
  },
  careless: (v) => {
    const r = carelessOf(v)
    return <>
      <div className={s.two}><Text title="Server">{r.files.ssh}</Text><Text title="Website">{r.files.web}</Text></div><Text title="Containers">{r.files.container}</Text>
      {r.locked && <Verdict ok={false}>You have locked yourself out. Passwords are off, and no key is installed. On a real server you would now need to walk to it. Install and test the key first.</Verdict>}
      {r.findings.length ? <Findings list={r.findings} /> : <Verdict ok={!r.locked}>None of the nine mistakes is left. This does not make the server safe. It takes away the easiest ways in.</Verdict>}
    </>
  },
  binary: (v) => {
    const f = strangers.find((x) => x.name === v.file)!, texts = strings(f.bytes, Number(v.least))
    return <>
      <p className={b.note}>{f.name}, {f.whole ? `${f.bytes.length} bytes, complete` : 'only the first bytes are here'}. By its first bytes: <strong>{kindOf(f.bytes)}</strong>.</p>
      {v.view === 'texts' ? <Table head={['At', 'Text']}>{texts.map((t) => <tr key={t.at}><td><code>0x{t.at.toString(16)}</code></td><td><code>{t.text}</code></td></tr>)}</Table>
        : v.view === 'parts' && f.whole ? <Table head={['From', 'Bytes', 'Part', 'What it says']}>{program.map((p) => <tr key={p.id}><td><code>0x{p.from.toString(16)}</code></td><td>{p.bytes.length}</td><th scope="row">{p.name}</th><td>{p.says}</td></tr>)}</Table>
          : v.view === 'code' && f.whole ? <Table head={['At', 'Bytes', 'Instruction', 'In words']}>{instructions.map((i) => <tr key={i[0]}><td><code>0x{i[0].toString(16)}</code></td><td><code>{i[1]}</code></td><td><code>{i[2]}</code></td><td>{i[3]}</td></tr>)}</Table>
            : v.view === 'bytes' ? <pre className={own.dump} tabIndex={0}>{dump(f.bytes, 0, f.bytes.length)}</pre> : <Verdict>Only the first bytes of this file are here. They say what it is, and nothing about what it does.</Verdict>}
      {v.view === 'texts' && <p className={b.note}>{texts.length === 1 ? 'One text' : `${texts.length} texts`} of at least {String(v.least)} letters. Short ones are often instructions that happen to look like letters.</p>}
      <Verdict ok={v.kind === '?' && v.does === '?' && v.cannot === '?' ? undefined : v.kind === 'exe' && v.does === 'write' && v.cannot === 'nothing'}>{v.kind === 'exe' && v.does === 'write' && v.cannot === 'nothing' ? 'You know what both files are, and you have started neither. That is the first rule of this work.' : 'Decide on the three questions in the settings. A name proves nothing, and the first bytes prove a little more.'}</Verdict>
    </>
  },
  firmware: (v) => {
    const e = surprise(), file = contents.find((c) => c.path === v.path)!, word = String(v.word).toLowerCase(), hits = strings(image(), 6).filter((t) => t.text.toLowerCase().includes(word))
    return <>
      <svg viewBox="0 0 640 168" className={s.lanes} role="img" aria-label="Entropy along the image: medium at the start, high from 8 to 34 KiB and from 36 to 54 KiB, medium in the settings at 56 KiB, zero in the empty parts.">
        {[0, 4, 8].map((y) => <g key={y}><line x1={26} x2={634} y1={136 - y * 14} y2={136 - y * 14} stroke="var(--line)" /><text x={18} y={140 - y * 14} textAnchor="end" fontSize="12">{y}</text></g>)}
        {e.map((x, i) => <rect key={i} x={28 + i * 9.45} y={136 - x * 14} width={7.6} height={Math.max(1, x * 14)} rx={1.5} fill={x > 7.5 ? 'var(--violet)' : x > 0.2 ? 'var(--cyan)' : 'var(--line-strong)'} />)}
        {[0, 16, 32, 48, 64].map((x) => <text key={x} x={28 + x * 9.45} y={156} textAnchor={x === 64 ? 'end' : x ? 'middle' : 'start'} fontSize="12">{x} KiB</text>)}
      </svg>
      <p className={s.key}><span style={{ '--c': 'var(--violet)' } as CSSProperties}>above 7.5 bits a byte: packed or encrypted</span><span style={{ '--c': 'var(--cyan)' } as CSSProperties}>program or text</span><span style={{ '--c': 'var(--line-strong)' } as CSSProperties}>empty</span></p>
      {v.tool === 'scan' ? <Table head={['At', 'Hex', 'Found']}>{scan().map((x) => <tr key={x.at}><td>{x.at.toLocaleString('en')}</td><td><code>0x{x.at.toString(16)}</code></td><td>{x.what}</td></tr>)}</Table>
        : v.tool === 'entropy' ? <Verdict>The height says how surprising each next byte is. Packed and encrypted data look the same here. The bytes at the front of a part, which the first tool reads, tell them apart.</Verdict>
          : v.tool === 'texts' ? <div className={own.log} tabIndex={0} role="region" aria-label="Texts"><table className={s.table}><thead><tr><th scope="col">At</th><th scope="col">Text</th></tr></thead><tbody>{hits.slice(0, 60).map((t) => <tr key={t.at}><td><code>0x{t.at.toString(16)}</code></td><td><code>{t.text}</code></td></tr>)}</tbody></table></div>
            : <div className={s.two}><Table head={['Files after unpacking']}>{contents.map((c) => <tr key={c.path}><td><code>{c.path === v.path ? <strong>{c.path}</strong> : c.path}</code></td></tr>)}</Table><Text title={file.path}>{file.text}</Text></div>}
      {v.tool === 'texts' && <p className={b.note}>{hits.length} texts{word ? ` with “${String(v.word)}”` : ' of six letters or more'}. Many in the packed parts are chance.</p>}
      <Verdict ok={v.secret === '?' && v.version === '?' ? undefined : v.packed === 'packed' && v.version === '2.1.0' && v.secret === '/etc/cloud.conf' && v.worst === 'same'}>{v.secret === '/etc/cloud.conf' && v.worst === 'same' ? 'One look into one oven, and somebody could speak in the name of all of them. The repair is a key of its own for each device, made in the factory.' : 'Decide on the four questions in the settings.'}</Verdict>
    </>
  },
  sensor: (v, set) => {
    const borders = listOf(v.borders), taken = listOf(v.taken), m = modelled(taken), box = (x: number, label: string, sub: string) => <g transform={`translate(${x} 56)`}><rect width={112} height={58} rx={9} fill="var(--raised)" stroke="var(--line-strong)" strokeWidth="1.5" /><text x={56} y={27} textAnchor="middle" fontSize="15" style={{ fill: 'var(--text)', fontWeight: 550 }}>{label}</text><text x={56} y={45} textAnchor="middle" fontSize="12">{sub}</text></g>
    const cut = (id: string, x: number) => <line key={id} x1={x} x2={x} y1={14} y2={156} stroke={borders.includes(id) ? 'var(--rose)' : 'var(--line)'} strokeWidth={borders.includes(id) ? 3 : 1.5} strokeDasharray="7 6" />
    return <>
      <svg viewBox="0 0 640 170" className={s.lanes} role="img" aria-label={`Sensor, gateway, cloud service and database in a row, an app above the cloud. Borders drawn: ${borders.length ? borders.join(', ') : 'none'}.`}>
        {[[112, 160], [272, 336], [448, 520]].map(([a, z]) => <line key={a} x1={a} x2={z} y1={85} y2={85} stroke="var(--text-2)" strokeWidth="2" />)}
        <path d="M392 56V34" stroke="var(--text-2)" strokeWidth="2" /><rect x={336} y={4} width={112} height={30} rx={8} fill="var(--raised)" stroke="var(--line-strong)" /><text x={392} y={24} textAnchor="middle" fontSize="14" style={{ fill: 'var(--text)' }}>App</text>
        {box(0, 'Sensor', 'freezer')}{box(160, 'Gateway', 'at home')}{box(336, 'Service', 'in the cloud')}{box(520, 'Database', 'in the cloud')}
        {cut('air', 136)}{cut('line', 304)}{cut('inside', 484)}<line x1={322} x2={462} y1={45} y2={45} stroke={borders.includes('app') ? 'var(--rose)' : 'var(--line)'} strokeWidth={borders.includes('app') ? 3 : 1.5} strokeDasharray="7 6" />
      </svg>
      <div className={own.marks} role="group" aria-label="Where does trust end?"><h3>Where does trust end?</h3>{links.map((l) => <Mark key={l.id} on={borders.includes(l.id)} words={['a border', 'no border']} onClick={() => set('borders', flip(v.borders, l.id))}>{l.name}{borders.includes(l.id) && <small>{l.why}</small>}</Mark>)}</div>
      <Table head={['Threat', 'Risk before', 'What is left']}>{m.left.map((t) => <tr key={t.id}><th scope="row">{t.text}</th><td>{t.risk}</td><td><span className={own.bar} style={{ '--w': `${(t.left / 25) * 100}%` } as CSSProperties} data-high={t.left >= 10}>{t.left}</span></td></tr>)}</Table>
      <div className={own.marks} role="group" aria-label="Measures"><h3>Measures, for {BUDGET} days of work</h3>{measures.map((x) => <Mark key={x.id} on={taken.includes(x.id)} words={['taken', `${x.cost} ${x.cost === 1 ? 'day' : 'days'}`]} onClick={() => set('taken', flip(v.taken, x.id))}>{x.name}</Mark>)}</div>
      <Verdict ok={m.cost > BUDGET ? false : m.worst <= 8 ? true : undefined}>{m.cost > BUDGET ? `This costs ${m.cost} days, and you have ${BUDGET}.` : taken.includes('hidden') ? 'A hidden name keeps nobody away: every device that connects says it aloud. This day would be better spent elsewhere.' : m.worst <= 8 ? 'No threat is left with a high risk, and the work fits. What remains is known, and somebody has decided to live with it.' : `The largest remaining risk is ${m.worst}.`}</Verdict>
      <Readout items={[['Work', `${m.cost} of ${BUDGET} days`], ['Risk before', m.before], ['Risk left', m.sum]]} />
    </>
  },
  alarm: (v, set) => {
    const a = alarms.find((x) => x.id === v.alarm)!, seen = listOf(v.seen), verdict = v[`real-${a.id}`], right = verdict === (a.real ? 'yes' : 'no')
    return <>
      <div className={own.alarm}><strong>{a.title}</strong><p>{a.text}</p></div>
      <div className={own.sources}>{(Object.keys(sourceNames) as SourceId[]).map((id) => { const key = `${a.id}:${id}`, open = seen.includes(key); return <section key={id}><h3>{sourceNames[id]}</h3>{open ? <pre tabIndex={0}>{a.logs[id]}</pre> : <button type="button" onClick={() => set('seen', flip(v.seen, key))}>Ask for it</button>}</section> })}</div>
      <Verdict ok={verdict === '?' ? undefined : right}>{verdict === '?' ? 'Ask as many sources as you need, and decide in the settings.' : right ? a.story : a.real ? 'Look at the second factor and at what happened in the mailbox afterwards. Does that fit a colleague at home, asleep?' : 'Look at the calendar, and at what the company VPN does to the address of the laptop.'}</Verdict>
      {a.real && right && <Verdict ok={v.reach === 'mailbox' && v.first === 'sessions'}>{v.reach !== 'mailbox' ? 'How far did it get? The mailbox log and the computer log answer it.' : v.first === 'sessions' ? 'The computer was off and is clean. The account is not. End its sessions, change the password, remove the rule, and call the customer who got the false mail.' : v.first === 'wipe' ? 'The computer was switched off. Wiping it helps nobody, and the stranger is still signed in to the mailbox.' : v.first === 'wait' ? 'While you watch, the customer pays into the wrong account.' : v.first === 'mail' ? 'The stranger reads that mailbox, and would be the first to know.' : 'What do you do first?'}</Verdict>}
    </>
  },
  order: (v, set) => {
    const steps = listOf(v.steps), o = ordered(steps), inside = listOf(v.inside), mixed = [4, 0, 8, 2, 10, 6, 1, 9, 5, 3, 7].map((i) => assessment[i])
    return <>
      <ol className={own.steps}>{steps.map((id, i) => { const a = assessment.find((x) => x.id === id)!, bad = o.wrong >= 0 && i >= o.wrong; return <li key={id} data-bad={bad}><strong>{a.name}</strong><p>{bad && i === o.wrong ? o.why : a.does}</p></li> })}</ol>
      {steps.length < assessment.length && o.wrong < 0 && <div className={own.pick} role="group" aria-label="What comes next?"><h3>What comes next?</h3>{mixed.filter((a) => !steps.includes(a.id)).map((a) => <button key={a.id} type="button" onClick={() => set('steps', [...steps, a.id].join(' '))}>{a.name}</button>)}</div>}
      {o.wrong >= 0 && <div className={own.pick}><button type="button" onClick={() => set('steps', steps.slice(0, o.wrong).join(' '))}>Take the last step back</button></div>}
      {o.done && <Verdict ok>Eleven steps in order. The first two decide whether it is a job or an offence.</Verdict>}
      <div className={own.marks} role="group" aria-label="What may be tested?"><h3>The order names {RANGE}, and excludes the oven control. What may you test?</h3>{targets.map((t) => { const on = inside.includes(t.id); return <Mark key={t.id} on={on} words={['will be tested', 'left alone']} onClick={() => set('inside', flip(v.inside, t.id))}>{t.name}{on && <small>{t.why}</small>}</Mark> })}</div>
      {inside.some((id) => !targets.find((t) => t.id === id)!.inside) && <Verdict ok={false}>One of these is not covered by the permission. Touching it would be an attack on somebody else.</Verdict>}
    </>
  },
  zones: (v, set) => {
    const open = listOf(v.open), r = reach(open, v.start as ZoneId), at: Record<ZoneId, [number, number]> = { internet: [0, 0], dmz: [1, 0], servers: [2, 0], office: [0, 1], ovens: [1, 1], backup: [2, 1] }
    return <>
      <div className={own.zones}>{(Object.keys(at) as ZoneId[]).map((z) => <div key={z} style={{ gridColumn: at[z][0] + 1, gridRow: at[z][1] + 1 }} data-state={z === v.start ? 'start' : r.reached.includes(z) ? 'reached' : 'safe'}><strong>{zones[z]}</strong><span>{z === v.start ? 'the intruder is here' : r.reached.includes(z) ? `reached from ${zones[arrows.find((a) => a.id === r.how[z])!.from]}` : z === 'internet' ? 'outside' : 'out of reach'}</span></div>)}</div>
      <div className={own.marks} role="group" aria-label="Ten arrows"><h3>Ten arrows</h3>{arrows.map((a) => { const on = open.includes(a.id); return <Mark key={a.id} on={on} words={['allowed', 'closed']} onClick={() => set('open', flip(v.open, a.id))}>{zones[a.from]} → {zones[a.to]}: {a.what}{on !== a.needed && <small>{a.needed ? `Needed. ${a.why}` : a.why}</small>}</Mark> })}</div>
      <Verdict ok={r.missing.length === 0 && r.extra.length === 0}>{r.missing.length ? `Work stops: ${r.missing[0].what}.` : r.extra.length ? `Everybody can work, and ${r.extra.length === 1 ? 'one arrow is' : `${r.extra.length} arrows are`} open that nobody needs.` : `Everybody can work. From “${zones[v.start as ZoneId]}”, an intruder reaches ${r.reached.length === 0 ? 'nothing else' : r.reached.map((z) => zones[z].toLowerCase()).join(' and ')}. The backup is out of reach from everywhere.`}</Verdict>
    </>
  },
  cloud: (v) => {
    const r = cloudOf(v)
    return <>
      <Text title="The account, as text">{r.text}</Text>
      {!r.shop && <Verdict ok={false}>The shop shows empty frames. Its pictures are meant for everybody, so this storage may be public. Public is a mistake only where it is not intended.</Verdict>}
      {r.findings.length ? <Findings list={r.findings.map((f) => ({ level: f.level, text: f.text, repair: f.why }))} /> : <Verdict ok={r.shop}>Eight doors are closed, and the shop is {r.shop ? 'open' : 'broken'}. A program can ask these eight questions every hour, and that is what tools for cloud posture do.</Verdict>}
    </>
  },
  tree: (v, set) => {
    const r = treeOf(v), here = r.list.find((p) => p.id === v.pack) ?? r.list[0], like = lookalike(here.id)
    const line = (id: string, depth: number): ReactNode => { const p = r.list.find((x) => x.id === id); return p && <li key={id + depth}><button type="button" aria-pressed={p.id === here.id} onClick={() => set('pack', p.id)}>{p.id} <span>{p.version}</span></button>{p.needs.length > 0 && <ul>{p.needs.map((n) => line(n, depth + 1))}</ul>}</li> }
    return <>
      <div className={s.two}><div className={own.tree}><h3>shop, two packages chosen, {r.list.length} installed</h3><ul>{line('web-kit', 0)}{line('northwind-labels', 0)}</ul></div>
        <div className={own.paper}><h3>{here.id} {here.version}</h3><p>{here.about}</p><dl><div><dt>Brought in by</dt><dd>{packs.filter((p) => p.needs.includes(here.id)).map((p) => p.id).join(', ') || 'you'}</dd></div><div><dt>Similar name</dt><dd>{like ? `“${like}”, one letter away` : 'none that is well known'}</dd></div><div><dt>Known flaw</dt><dd>{here.trouble === 'old' ? 'yes, repaired in 0.9.9' : 'none listed'}</dd></div><div><dt>Fetched from</dt><dd>{here.id === 'northwind-labels' ? (v.internal === 'own' ? 'the company’s registry' : 'the public registry') : 'the public registry'}</dd></div></dl></div></div>
      <Verdict ok={r.open.length === 0}>{r.open.length ? `${r.open.length} of ${r.list.length} packages need a decision. Look at each one: how old, how named, from where?` : v.lock ? 'All three are settled, and the lock file keeps it so: the next installation takes exactly these versions with these fingerprints, or stops.' : 'All three are settled for today. Without a lock file, tomorrow’s installation may bring others.'}</Verdict>
      <Readout items={[['Chosen by you', r.direct], ['Installed', r.list.length], ['Open questions', r.open.length]]} />
    </>
  },
  clocks: (v) => {
    const r = timeline(Number(v.server), Number(v.firewall))
    return <>
      <div className={own.log} tabIndex={0} role="region" aria-label="Events in order"><table className={s.table}><thead><tr>{['Time, corrected', 'As written', 'Machine', 'Event'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{r.list.map((e) => <tr key={e.n} data-pair={e.pair}><td>{clock(e.shown)}</td><td className="muted">{clock(e.written)}</td><td><span className={own.dot} data-machine={e.machine} />{machines[e.machine]}</td><td>{e.text}</td></tr>)}</tbody></table></div>
      <Table head={['Seen by two machines', 'Apart']}>{r.pairs.map((p) => <tr key={p.pair}><th scope="row">{p.pair === 'outside' ? 'The connection to 198.51.100.66: laptop and firewall' : 'The sign-in to the server: laptop and server'}</th><td>{p.apart} min</td></tr>)}</Table>
      <Verdict ok={r.right}>{r.right ? 'The clocks agree. Both events that two machines saw are now at the same minute, and the story reads from top to bottom.' : r.list[0].machine === 'firewall' ? 'As it stands, the firewall saw the connection before anybody opened the mail. That cannot be. Its clock says something else than the clock of the laptop.' : 'Look at the events that two machines have seen. They happened once, so their times must agree.'}</Verdict>
    </>
  },
}

export default function DefenceBench({ config, onChange, report, guide }: BenchProps<'defence'>) {
  const scene = getScene(config.scene)
  const v = useMemo(() => withDefaults(scene.props, config.set), [scene, config.set])
  const m = useMemo(() => scene.read(v), [scene, v])
  useEffect(() => report({ ...m, scene: scene.id }), [m, scene, report])
  const set: Set = (key, value) => onChange({ ...config, set: { ...config.set, [key]: value } }, key)
  return (
    <SceneFrame guide={guide} props={scene.props.filter((p) => !scene.inside?.includes(p.key))} values={v} onSet={set}
      choose={guide ? undefined : <label className={b.note}>Desk<select className={b.select} value={scene.id} onChange={(e) => onChange({ scene: e.target.value, set: {} })}>{scenes.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>}>
      <section className={`${b.panel} ${s.scene}`}>{views[scene.id](v, set)}</section>
      <p className={b.note}><strong>How this works.</strong> {scene.formula}</p>
    </SceneFrame>
  )
}
