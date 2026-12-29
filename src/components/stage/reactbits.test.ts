import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import list from '@/reactbits/components.json'

const files = (dir: string): string[] => readdirSync(dir).flatMap((x) => { const p = join(dir, x); return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(p) ? [p] : [] })

it('keeps only the components of React Bits that a page uses', () => {
  const own = files('src').filter((p) => !p.includes('reactbits')).map((p) => readFileSync(p, 'utf8')).join('\n')
  const names = Object.keys(list.components)
  for (const name of names) { expect(existsSync(`src/reactbits/${name}/${name}.tsx`), name).toBe(true); expect(own.includes(`@/reactbits/${name}/${name}'`), `${name} is used`).toBe(true) }
  expect(readdirSync('src/reactbits').filter((x) => statSync(`src/reactbits/${x}`).isDirectory()).sort()).toEqual(names.sort())
})
