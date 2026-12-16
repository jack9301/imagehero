/**
 * Prerenders one HTML file per route.
 *
 * The app is a single-page bundle, but every route needs to be a real URL
 * with its own metadata: crawlers do not run JavaScript, and the sitemap
 * should only list addresses that actually resolve.
 *
 * The built `dist/index.html` already carries the hashed asset URLs, the
 * font links and the pre-paint theme script, so it is used as the template
 * and each route gets its own copy with the metadata swapped.
 */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

const config = JSON.parse(readFileSync(join(root, 'src', 'routes.json'), 'utf8'));
const template = readFileSync(join(dist, 'index.html'), 'utf8');

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const replaceMeta = (html, kind, key, value) => {
  // Attributes may sit on separate lines, so match the whole tag and swap
  // only its content value.
  const pattern = new RegExp(`<meta\\s+${kind}="${key}"\\s+content="[^"]*"\\s*/?>`, 'i');
  const match = html.match(pattern);
  if (!match) {
    throw new Error(`Could not find <meta ${kind}="${key}"> in the built template`);
  }
  return html.replace(
    pattern,
    match[0].replace(/content="[^"]*"/, `content="${escapeHtml(value)}"`)
  );
};

const replaceLink = (html, rel, href) => {
  const pattern = new RegExp(`<link\\s+rel="${rel}"\\s+href="[^"]*"\\s*/?>`, 'i');
  const match = html.match(pattern);
  if (!match) {
    throw new Error(`Could not find <link rel="${rel}"> in the built template`);
  }
  return html.replace(
    pattern,
    match[0].replace(/href="[^"]*"/, `href="${escapeHtml(href)}"`)
  );
};

const replaceTitle = (html, title) =>
  html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

const replaceJsonLd = (html, data) => {
  // The opening tag carries an id, so the pattern has to tolerate attributes
  // rather than matching the tag exactly.
  const pattern = /(<script[^>]*type="application\/ld\+json"[^>]*>)[\s\S]*?(<\/script>)/i;
  const match = html.match(pattern);
  if (!match) {
    throw new Error('Could not find the JSON-LD block in the built template');
  }
  return html.replace(pattern, `$1${JSON.stringify(data, null, 2)}$2`);
};

for (const route of config.routes) {
  const canonical = `${config.site}${route.path === '/' ? '/' : route.path}`;

  let html = template;
  html = replaceTitle(html, route.title);
  html = replaceMeta(html, 'name', 'description', route.description);
  html = replaceLink(html, 'canonical', canonical);

  html = replaceMeta(html, 'property', 'og:url', canonical);
  html = replaceMeta(html, 'property', 'og:title', route.title);
  html = replaceMeta(html, 'property', 'og:description', route.description);

  html = replaceMeta(html, 'name', 'twitter:url', canonical);
  html = replaceMeta(html, 'name', 'twitter:title', route.title);
  html = replaceMeta(html, 'name', 'twitter:description', route.description);

  html = replaceJsonLd(html, {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        '@id': `${config.site}/#app`,
        name: config.siteName,
        url: `${config.site}/`,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Any modern web browser',
        browserRequirements: 'Requires JavaScript',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: config.defaultDescription,
        featureList: [
          'Batch compression',
          'Pixel, percentage and preset resizing',
          'Conversion between PNG, JPEG, WebP and AVIF',
          'Zero-upload processing in the browser',
        ],
      },
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        name: route.h1,
        description: route.description,
        url: canonical,
        isPartOf: { '@type': 'WebSite', name: config.siteName, url: `${config.site}/` },
        about: { '@id': `${config.site}/#app` },
      },
    ],
  });

  const directory = route.path === '/' ? dist : join(dist, route.path.slice(1));
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'index.html'), html, 'utf8');

  console.log(`prerendered ${route.path}`);
}

// Static hosts serve 404.html for unknown paths. Booting the app there lets
// the client router resolve the address instead of showing a dead end.
copyFileSync(join(dist, 'index.html'), join(dist, '404.html'));

console.log('prerender complete');
