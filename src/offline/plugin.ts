/** Writes the service worker at the end of a build. The build alone knows the names of its files, so the lists are made here and not kept by hand. */
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import { headers } from '../deploy/headers'
import { reach, worker, type Built } from './files'

export function offline(): Plugin {
  let base = '/', open = ''
  return {
    name: 'substrate-offline', apply: 'build', enforce: 'post',
    configResolved(config) { base = config.base; open = config.publicDir },
    writeBundle(options, bundle) {
      const out = options.dir!, chunks: Built[] = [], text = (f: string) => readFileSync(join(out, f), 'utf8')
      for (const f of Object.values(bundle)) if (f.type === 'chunk') chunks.push({ file: f.fileName, imports: f.imports, later: f.dynamicImports, sources: f.moduleIds.map((x) => x.replaceAll('\\', '/')), entry: f.isEntry })
      const styles = new Map<string, string[]>()
      for (const f of Object.values(bundle)) if (f.type === 'chunk') styles.set(f.fileName, [...((f as { viteMetadata?: { importedCss?: Set<string> } }).viteMetadata?.importedCss ?? [])])
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map') && existsSync(join(out, f)))
      const { shell, lessons } = reach({ chunks, styles, files, text })
      const plain = existsSync(open) ? readdirSync(open).filter((f) => !f.startsWith('.') && statSync(join(open, f)).isFile()) : []
      const kept = [...new Set(['index.html', ...shell, ...plain])], all = files.filter((f) => f.startsWith('assets/')), size = (f: string) => statSync(join(out, f)).size
      const version = createHash('sha256').update(files.sort().join('\n')).update(text('index.html')).update(JSON.stringify(headers(text('index.html')))).digest('hex').slice(0, 12)
      writeFileSync(join(out, 'offline.json'), JSON.stringify({ version, lessons: lessons.filter((f) => !kept.includes(f)).map((f) => [base + f, size(f)]) }))
      writeFileSync(join(out, 'sw.js'), worker({ version, base, shell: [...kept, 'offline.json'].map((f) => base + f), assets: all.map((f) => base + f) }))
    },
  }
}
