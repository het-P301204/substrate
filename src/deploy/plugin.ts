import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Plugin } from 'vite'
import { forCaddy, forNginx, forPages, headers } from './headers'

/** Every package that has a heading in the list and no text below it must have its text in `src/deploy/licences.md`. Otherwise the build stops. */
function without(texts: string, list: string) {
  const bare = [...list.matchAll(/^## (\S+) - .*\n+(?=## |$(?![\s\S]))/gm)].map((m) => m[1]), missing = bare.filter((name) => !texts.includes(`\`${name}\``))
  if (missing.length) throw new Error(`No licence text for ${missing.join(', ')}. Add it to src/deploy/licences.md.`)
  return texts
}

/** Writes the settings for web servers next to the build, and sends the same headers from `vite preview`. */
export function deploy(): Plugin {
  let out = 'dist'
  return {
    name: 'substrate-deploy', enforce: 'post',
    configResolved(config) { out = resolve(config.root, config.build.outDir) },
    writeBundle(options) {
      const dir = options.dir!, html = readFileSync(join(dir, 'index.html'), 'utf8'), side = `${dir}-server`
      writeFileSync(join(dir, '_headers'), forPages(html)); writeFileSync(join(dir, '_redirects'), '/assets/*  /assets/:splat  200\n/*  /index.html  200\n')
      // React Bits lies among the sources, so the bundler does not know its licence. Some packages name theirs and leave out the text.
      appendFileSync(join(dir, 'licences.md'), `\n## React Bits (MIT with Commons Clause)\n\n${readFileSync(resolve('src/reactbits/LICENSE.md'), 'utf8')}\n${without(readFileSync(resolve('src/deploy/licences.md'), 'utf8'), readFileSync(join(dir, 'licences.md'), 'utf8'))}`)
      mkdirSync(side, { recursive: true }); writeFileSync(join(side, 'nginx.conf'), forNginx(html)); writeFileSync(join(side, 'Caddyfile'), forCaddy(html))
    },
    configurePreviewServer(server) { server.middlewares.use((_, answer, next) => { try { for (const [k, v] of headers(readFileSync(join(out, 'index.html'), 'utf8'))) answer.setHeader(k, v) } catch { /* no build yet */ } next() }) },
  }
}
