import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Plugin } from 'vite'
import { forCaddy, forNginx, forPages, headers } from './headers'

/** Writes the settings for web servers next to the build, and sends the same headers from `vite preview`. */
export function deploy(): Plugin {
  let out = 'dist'
  return {
    name: 'substrate-deploy', enforce: 'post',
    configResolved(config) { out = resolve(config.root, config.build.outDir) },
    writeBundle(options) {
      const dir = options.dir!, html = readFileSync(join(dir, 'index.html'), 'utf8'), side = `${dir}-server`
      writeFileSync(join(dir, '_headers'), forPages(html)); writeFileSync(join(dir, '_redirects'), '/assets/*  /assets/:splat  200\n/*  /index.html  200\n')
      // React Bits is copied into the sources, so the bundler does not know its licence.
      appendFileSync(join(dir, 'licences.md'), `\n## React Bits (MIT with Commons Clause)\n\n${readFileSync(resolve('src/reactbits/LICENSE.md'), 'utf8')}`)
      mkdirSync(side, { recursive: true }); writeFileSync(join(side, 'nginx.conf'), forNginx(html)); writeFileSync(join(side, 'Caddyfile'), forCaddy(html))
    },
    configurePreviewServer(server) { server.middlewares.use((_, answer, next) => { try { for (const [k, v] of headers(readFileSync(join(out, 'index.html'), 'utf8'))) answer.setHeader(k, v) } catch { /* no build yet */ } next() }) },
  }
}
