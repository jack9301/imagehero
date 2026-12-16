# ImageHero

A browser-based image compressor, resizer and converter. Your files are decoded,
resized and re-encoded on your own device — there is no upload endpoint, because
there is no server to upload them to.

Live at **https://imagehero.net**

## What it does

- **Compress** — set a target quality and process a whole batch. The byte counts
  shown are measured from the blob you are about to download, not estimated.
- **Resize** — exact pixel dimensions, a percentage, or a preset for each social
  platform. Fit inside, fill and crop, or stretch.
- **Convert** — JPEG, PNG, WebP and AVIF. Transparency survives in the formats
  that can hold it and is matted with a colour you choose in the ones that cannot.

Batch a folder, download the whole thing as a zip.

## How the privacy claim works

The application is a static bundle. It pulls in no third-party JavaScript, sets
no cookies and runs no analytics. When you drop a file, the browser reads it
through the File API, decodes it with `createImageBitmap` (honouring the EXIF
orientation), draws it onto an in-memory canvas at the size and quality you
chose, and hands you back the encoded blob.

The only external request the site makes is for the webfont. You can confirm this
by opening the network panel and watching.

## Stack

React 19 · TypeScript · Vite 6 · Tailwind CSS v4 · Framer Motion

No backend, no database, no API keys.

## Getting started

Requires Node.js 18 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
```

> On Windows, avoid `&` in the project folder path — npm's `.bin` shims break on
> it. `npm run dev` will fail with a confusing error if the path contains one.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Production build, then prerender one HTML file per route |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Check the resize geometry and transparency rules — fit modes, aspect ratio, edge cases |
| `npm run og-image` | Regenerate `public/og-image.png` (needs Pillow) |

## Project structure

```
App.tsx                 Application shell, routing and the batch queue
index.css               Design tokens and the shared component layer
src/routes.json         Route table — the single source of truth for metadata
src/router.ts           History-based router
src/seo.ts              Runtime metadata and structured data
scripts/prerender.mjs   Writes dist/<route>/index.html for every route
scripts/make_og_image.py  Generates the social preview card
services/imageService.ts  Decoding, geometry and encoding
components/             UI
```

### Routing and SEO

`src/routes.json` holds the title, description and heading for every route. The
app uses it at runtime, and `scripts/prerender.mjs` uses it after the build to
write a separate HTML file per route with that metadata baked in. Every route is
therefore a real, crawlable URL with its own canonical link, Open Graph tags and
structured data.

Adding a route means adding an entry to `src/routes.json` and a matching entry
in the `renderContent` switch in `App.tsx`. The prerenderer picks it up on the
next build.

## Deploying

The build output in `dist/` is fully static and works on any static host.
Cloudflare Pages, Netlify, Vercel and GitHub Pages all serve
`dist/<route>/index.html` for `/<route>` automatically.

```bash
npm run build
```

## Design

The interface follows a darkroom contact sheet: film perforations as a repeated
edge, a single safelight-orange accent, hairline rules instead of shadows, and
monospaced type for anything measured in bytes or pixels. The typefaces are
[Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque),
Instrument Sans and DM Mono.

## Licence

MIT
