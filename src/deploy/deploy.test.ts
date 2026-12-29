import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { forCaddy, forNginx, forPages, forVercel, headers, inlineScripts } from './headers'

const page = (end: string) => ['<html><head><script>', 'const a = 1', '</script><script type="module" src="/a.js"></script></head></html>'].join(end)
it('allows the inline script by its fingerprint, whatever its line ends', () => { expect(inlineScripts(page('\n'))).toHaveLength(1); expect(inlineScripts(page('\r\n'))).toEqual(inlineScripts(page('\n'))) })
it('forbids what the app does not need', () => {
  const policy = Object.fromEntries(headers(page('\n')))['Content-Security-Policy'], script = /script-src ([^;]*)/.exec(policy)![1]
  expect(script).not.toMatch(/unsafe|\*|http/); expect(policy).toContain("object-src 'none'"); expect(policy).toContain("frame-ancestors 'none'"); expect(/connect-src ([^;]*)/.exec(policy)![1].split(' ')).toEqual(["'self'", 'https://api.anthropic.com', 'http://localhost:*', 'http://127.0.0.1:*'])
})
it('writes the same headers for every kind of server', () => { for (const text of [forPages(page('\n')), forNginx(page('\n')), forCaddy(page('\n'))]) for (const [name, value] of headers(page('\n'))) { expect(text).toContain(name); expect(text).toContain(value) } })
it('keeps vercel.json in step with the page and the headers', async () => { await expect(forVercel(readFileSync('index.html', 'utf8').replace(/\r\n/g, '\n'))).toMatchFileSnapshot('../../vercel.json') })
