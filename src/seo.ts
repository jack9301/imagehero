import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, RouteMeta, SITE_NAME, SITE_URL } from './router';

const upsertMeta = (selector: string, attrs: Record<string, string>) => {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
};

const upsertLink = (rel: string, href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
};

const upsertJsonLd = (data: object) => {
  const id = 'route-jsonld';
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!el) {
    // The prerendered page already carries a block; adopt it rather than
    // adding a second one.
    el = document.head.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');
  }
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    document.head.appendChild(el);
  }
  el.id = id;
  el.textContent = JSON.stringify(data);
};

/**
 * Applies the metadata for a route to the live document.
 *
 * The prerendered HTML already carries the same values for crawlers; this
 * keeps the document correct as the user moves between routes.
 */
export const applyRouteMeta = (route: RouteMeta) => {
  const canonical = `${SITE_URL}${route.path === '/' ? '' : route.path}`;

  document.title = route.title;

  upsertMeta('meta[name="description"]', { name: 'description', content: route.description });
  upsertMeta('meta[name="robots"]', {
    name: 'robots',
    content: route.id === 'home' ? 'index, follow' : 'index, follow',
  });

  upsertLink('canonical', canonical);

  upsertMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' });
  upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
  upsertMeta('meta[property="og:title"]', { property: 'og:title', content: route.title });
  upsertMeta('meta[property="og:description"]', {
    property: 'og:description',
    content: route.description,
  });
  upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: SITE_NAME });

  upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
  upsertMeta('meta[name="twitter:url"]', { name: 'twitter:url', content: canonical });
  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: route.title });
  upsertMeta('meta[name="twitter:description"]', {
    name: 'twitter:description',
    content: route.description,
  });

  // One block, two nodes. A @graph keeps the application schema and the page
  // schema in the same document without one overwriting the other.
  upsertJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        '@id': `${SITE_URL}/#app`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Any modern web browser',
        browserRequirements: 'Requires JavaScript',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: DEFAULT_DESCRIPTION,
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
        isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/` },
        about: { '@id': `${SITE_URL}/#app` },
      },
    ],
  });
};

export const DEFAULT_META = {
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
};
