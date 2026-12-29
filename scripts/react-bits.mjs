/** Fetches the React Bits components named in src/reactbits/components.json. `npm install` runs it by itself.
 *
 *  Their licence (MIT with a Commons Clause) allows them in an app, and forbids handing on the components themselves.
 *  So they are not part of this repository. They come from one fixed commit of the original, and each is compared with its fingerprint.
 *
 *    node scripts/react-bits.mjs              all of them again
 *    node scripts/react-bits.mjs --missing    only what is not there yet
 *    node scripts/react-bits.mjs --update <commit>    move to another commit and write new fingerprints. Look at the pages afterwards. */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../src/reactbits/', import.meta.url), listed = new URL('components.json', root), list = JSON.parse(readFileSync(listed, 'utf8'))
/** What this project does not accept: four things the compiler refuses, and a font from another server. Everything else stays as it is. */
const fixes = {
  ActivityRibbon: [[/scale\.map\(\(v, i\) => \(\s*<span/, 'scale.map((_v, i) => (<span']],
  ScrollVelocity: [[/useAnimationFrame\(\(t, delta\)/, 'useAnimationFrame((_t, delta)']],
  TextPressure: [[/@import url\('\$\{fontUrl\}'\);/, "${fontUrl ? `@import url('${fontUrl}');` : ''}"]],
  SplitFlapText: [[/import \{ CSSProperties, HTMLAttributes/, 'import { type CSSProperties, type HTMLAttributes']],
}
const at = process.argv.indexOf('--update'), commit = at > 0 ? process.argv[at + 1] : list.commit
if (!/^[0-9a-f]{40}$/.test(commit ?? '')) throw new Error('A full commit of 40 characters is needed.')
const names = Object.keys(list.components), print = (text) => createHash('sha256').update(text).digest('hex')
/** The fingerprint of what lies in the folder now, so that a changed or half written component is noticed too. */
const here = (n) => { const dir = new URL(`${n}/`, root); return existsSync(dir) ? print(readdirSync(dir).sort().map((f) => `${f}\n${readFileSync(new URL(f, dir), 'utf8').replace(/\r\n/g, '\n')}`).join('\n')) : undefined }
const wanted = process.argv.includes('--missing') ? names.filter((n) => here(n) !== list.written?.[n]) : names

async function fetched(name) {
  for (let attempt = 1; ; attempt++) {
    try {
      const answer = await fetch(`https://raw.githubusercontent.com/DavidHDev/react-bits/${commit}/public/r/${name}-TS-CSS.json`)
      if (!answer.ok) throw new Error(`the server answered ${answer.status}`)
      return await answer.text()
    } catch (error) {
      if (attempt === 3) throw new Error(`React Bits, ${name}: ${error.message}. The components are needed to build. Try again with a connection: node scripts/react-bits.mjs --missing`, { cause: error })
      await new Promise((r) => setTimeout(r, attempt * 800))
    }
  }
}
await Promise.all(wanted.map(async (name) => {
  const text = await fetched(name)
  if (at > 0) list.components[name] = print(text)
  else if (print(text) !== list.components[name]) throw new Error(`React Bits, ${name}: the file is not the one this project was tested with. Nothing was written.`)
  const files = JSON.parse(text).files.map((f) => ({ name: f.path.split('/').at(-1), content: f.content }))
  if (!files.every((f) => /^\w[\w.-]*\.(tsx|ts|css)$/.test(f.name))) throw new Error(`React Bits, ${name}: a file has a name that is not expected. Nothing was written.`)
  mkdirSync(new URL(`${name}/`, root), { recursive: true })
  for (const f of files) writeFileSync(new URL(`${name}/${f.name}`, root), (fixes[name] ?? []).reduce((t, [from, to]) => t.replace(from, () => to), f.content).replace(/\r\n/g, '\n').replace(/\s*$/, '\n'))
  if (at > 0) (list.written ??= {})[name] = here(name)
  else if (here(name) !== list.written[name]) throw new Error(`React Bits, ${name}: what was written is not what was tested. Empty the folder src/reactbits/${name} and try again.`)
}))
if (at > 0) writeFileSync(listed, JSON.stringify({ ...list, commit }, null, 2) + '\n')
console.log(wanted.length ? `React Bits: ${wanted.length} components fetched and compared.` : 'React Bits: all components are there.')
