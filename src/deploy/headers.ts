/** The headers a web server should send with the app. The build writes them for common hosts, and the local preview sends them too, so that tests run under the same rules. */
import { createHash } from 'node:crypto'

/** Browsers turn Windows line ends into plain ones before they calculate the fingerprint, so it is calculated the same way here.
 *  The one script inside index.html sets the theme before the first paint. It is allowed by its fingerprint, and no other inline script is. */
export const inlineScripts = (html: string) => [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1].replace(/\r\n?/g, '\n')).digest('base64')}'`)

export function headers(html: string): [name: string, value: string][] {
  const policy: [string, string[]][] = [
    ['default-src', ["'self'"]],
    ['script-src', ["'self'", ...inlineScripts(html)]],
    // Mermaid and CodeMirror write style elements, and KaTeX and Mermaid place their parts with style attributes.
    ['style-src', ["'self'", "'unsafe-inline'"]],
    // Pictures of notes are blobs, and small drawings are data addresses.
    ['img-src', ["'self'", 'blob:', 'data:']],
    ['font-src', ["'self'", 'data:']],
    // Only the optional tutor speaks to anybody else: to Anthropic, or to a model on this computer.
    ['connect-src', ["'self'", 'https://api.anthropic.com', 'http://localhost:*', 'http://127.0.0.1:*']],
    ['worker-src', ["'self'"]],
    ['manifest-src', ["'self'"]],
    ['object-src', ["'none'"]], ['base-uri', ["'self'"]], ['form-action', ["'self'"]], ['frame-ancestors', ["'none'"]],
  ]
  return [
    ['Content-Security-Policy', policy.map(([k, v]) => `${k} ${v.join(' ')}`).join('; ')],
    ['X-Content-Type-Options', 'nosniff'],
    ['X-Frame-Options', 'DENY'],
    ['Referrer-Policy', 'no-referrer'],
    ['Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=()'],
    ['Cross-Origin-Opener-Policy', 'same-origin'],
    ['Cross-Origin-Resource-Policy', 'same-origin'],
    // Read by browsers only when the page came over HTTPS.
    ['Strict-Transport-Security', 'max-age=31536000'],
  ]
}
/** Files under /assets/ carry a fingerprint of their content in their name. Everything else has to be asked for again. */
export const caching = { assets: 'public, max-age=31536000, immutable', other: 'no-cache' }

/** For Netlify and Cloudflare Pages. */
export const forPages = (html: string) => `/*\n${headers(html).map(([k, v]) => `  ${k}: ${v}`).join('\n')}\n  Cache-Control: ${caching.other}\n\n/assets/*\n  ! Cache-Control\n  Cache-Control: ${caching.assets}\n`
/** For Vercel, which reads `vercel.json` from the repository, before anything is built. The file is written by its test: `npm test -- src/deploy -u`.
 *  Of two rules that set the same header, the later one counts. Files that exist are served first, and a missing one under /assets/ stays missing. */
export const forVercel = (html: string) => JSON.stringify({
  $schema: 'https://openapi.vercel.sh/vercel.json',
  framework: 'vite', installCommand: 'npm ci', buildCommand: 'npm run build', outputDirectory: 'dist',
  headers: [
    { source: '/(.*)', headers: [...headers(html), ['Cache-Control', caching.other]].map(([key, value]) => ({ key, value })) },
    { source: '/assets/(.*)', headers: [{ key: 'Cache-Control', value: caching.assets }] },
  ],
  rewrites: [{ source: '/((?!assets/).*)', destination: '/index.html' }],
}, null, 2) + '\n'
/** For nginx, inside a `server` block that already has its name and its certificate. */
export const forNginx = (html: string) => `# Written by the build. Include it in a server block that listens with TLS:  include /path/to/substrate/nginx.conf;
root /path/to/substrate;   # the folder with index.html
index index.html;
${headers(html).map(([k, v]) => `add_header ${k} "${v}" always;`).join('\n')}
add_header Cache-Control "${caching.other}" always;
gzip on; gzip_types text/css application/javascript application/json image/svg+xml application/manifest+json; gzip_min_length 1024;
location /assets/ {
${headers(html).map(([k, v]) => `  add_header ${k} "${v}" always;`).join('\n')}
  add_header Cache-Control "${caching.assets}";   # without "always", so that nobody keeps the news that a file is missing
  try_files $uri =404;
}
# Every address of the app is answered with the same page.
location / { try_files $uri /index.html; }
`
/** For Caddy, which fetches its own certificate. */
export const forCaddy = (html: string) => `# Written by the build. Replace the name and the folder.
substrate.example.com {
  root * /path/to/substrate
  encode zstd gzip
  header {
${headers(html).map(([k, v]) => `    ${k} "${v}"`).join('\n')}
    Cache-Control "${caching.other}"
  }
  handle /assets/* {
    header Cache-Control "${caching.assets}"
    file_server
  }
  # Every address of the app is answered with the same page. A missing file under /assets/ stays missing.
  handle {
    try_files {path} /index.html
    file_server
  }
}
`
