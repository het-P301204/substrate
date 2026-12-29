import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { deploy } from './src/deploy/plugin'
import { offline } from './src/offline/plugin'

export default defineConfig({
  plugins: [react(), offline(), deploy()],
  define: { __VERSION__: JSON.stringify((JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }).version) },
  resolve: { alias: { '@hugeicons/react': fileURLToPath(new URL('./src/reactbits/icons.tsx', import.meta.url)), '@hugeicons/core-free-icons': fileURLToPath(new URL('./src/reactbits/icons.tsx', import.meta.url)), '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // The 3D chunk is large by nature; it is only ever loaded on demand.
  build: { chunkSizeWarningLimit: 1000, license: { fileName: 'licences.md' } },
  // A few tests calculate for seconds when the computer is busy with something else.
  test: { environment: 'node', include: ['src/**/*.test.ts'], testTimeout: 30_000 },
})
