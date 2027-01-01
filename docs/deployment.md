# Deployment, copies and recovery

[Back to the overview](../README.md)

The app runs entirely in the browser. It works from your own computer or from any host for plain files, needs nothing that costs money, and keeps the data of each learner in their own browser either way.

## Configuration

None is needed. There are no environment variables, no keys and no settings files, and nothing secret may ever be put into the build: everything in `dist/` can be read by everybody. `.env.example` says the same and lists three variables that change only how the browser tests run. The tutor is set up by each learner inside the app.

`npm ci` fetches the components of React Bits from GitHub, at a fixed commit, and compares each file with a fingerprint. That is the only connection besides the npm registry.

## On this computer

```powershell
npm ci
```
```powershell
npm run build
```
```powershell
npm run preview -- --port 4173
```

Then open `http://localhost:4173`. The address matters: the browser keeps data for each address and port, so always use the same one. Installing it as an app (Chrome and Edge: the symbol in the address bar) gives it a window of its own.

## On a server

`npm run build` writes everything:

| Output | For |
|---|---|
| `dist/` | The files to serve, with `index.html`, `sw.js`, `robots.txt` and the fingerprinted files in `assets/` |
| `dist/_headers`, `dist/_redirects` | Hosts that read them, such as Netlify and Cloudflare Pages |
| `dist-server/nginx.conf`, `dist-server/Caddyfile` | Your own server. Copy them, and set the folder and the name |
| `vercel.json` (in the repository) | Vercel. It holds the same headers, and a test keeps it in step |

A server has to do four things. The files above do them already:

1. **HTTPS.** Without it, the service worker and the cryptography workshop do not run. `localhost` is the only exception. Caddy fetches a certificate by itself.
2. **Answer unknown addresses with `index.html`,** but not those under `/assets/`.
3. **Send the security headers.** They are written by `src/deploy/headers.ts`. The fingerprint in the content policy changes when the script in `index.html` changes, so copy the settings again after every build.
4. **Keep `/assets/` for a year, and ask again for everything else.** Otherwise new versions do not arrive.

The app must stand at the root of its address, not in a folder.

**A model on another computer.** The content policy lets the tutor reach only `api.anthropic.com` and models on the same computer as the browser. To allow another address in your own copy, add it to `connect-src` in `src/deploy/headers.ts`, run `npm test -- src/deploy -u`, and build again. Use HTTPS for it: browsers do not let a page with HTTPS ask an address without.

**Checked:** the preview server sends the same headers, and all tests run against it. **Vercel was tried** on 1 January 2027: https://substrate-six-nu.vercel.app sends the same headers as the preview, answers direct addresses, and works without a connection. One difference: Vercel also marks the answer for a missing file under `/assets/` as one to keep for a year. That matters only to a browser that asked for an old file after an update, if that old version is then put back. The settings for nginx, Caddy, Netlify and Cloudflare were written from their documentation and **not tried on a real server**. After the first upload, look at the headers, open a lesson address directly, and try it without a connection.

**Search engines:** `public/robots.txt` lets them in. A copy that should not be found needs `Disallow: /` there.

**Logs and monitoring:** there is nothing to run, so there is nothing to watch except the web server. The app keeps its technical log in the browser and sends it nowhere. To learn about faults, look at Your data, “If something goes wrong”.

## On Vercel, step by step

`npx vercel deploy --prod` in the project folder sends the sources, and Vercel builds them with `vercel.json`. To deploy on every push instead, connect the repository once in the Vercel project under Settings, Git. Two addresses in `index.html` (`og:url`, `og:image`) name this site: change them in a copy of your own.

## A new version

1. `npm test`, `npm run typecheck`, `npm run build`, then `npm run test:e2e`.
2. Upload `dist/` completely. Leave the old files in `assets/` for a while: open windows still need them.
3. Open windows show that a new version is ready. Data is brought forward by the app itself (see [Data model](data-model.md)).

**Back to the old one:** upload the old `dist/`. Data that the newer version has already changed to a newer shape is put aside by an older one, so restore the copy from before the update.

**Reproducible:** `npm ci` installs exactly what `package-lock.json` says. Two builds of the same files give the same files.

## Copies and recovery

**The data exists only in the browser.** Clearing its data, another profile, another computer or another address all begin empty.

- **Make a copy:** My learning, Your data, Save a copy. One file with everything, pictures if wanted, never the key of the tutor. Once a week is a good habit. The app does not remind you of it.
- **Restore:** Your data, Open a copy. You see what is inside first, and choose between adding and replacing. The state from before is kept, so you can go back.
- **Another device:** save there, open here. Adding joins both and loses nothing.
- **To read without the app:** Markdown for everything, CSV for tables, `.ics` for the calendar.
- **If the app says that data could not be read:** it is put aside, not deleted. Save it as a file on Your data before removing it.
- **The program itself** is in the git repository.
