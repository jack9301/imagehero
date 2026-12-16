import { useCallback, useEffect, useState } from 'react';
import routesData from './routes.json';

export type RouteId = 'home' | 'compress' | 'resize' | 'convert' | 'about' | 'privacy' | 'terms';

export interface RouteMeta {
  path: string;
  id: RouteId;
  nav: string;
  title: string;
  description: string;
  h1: string;
  lede: string;
  tool: 'compress' | 'resize' | 'convert' | null;
}

export const SITE_URL = routesData.site;
export const SITE_NAME = routesData.siteName;
export const DEFAULT_TITLE = routesData.defaultTitle;
export const DEFAULT_DESCRIPTION = routesData.defaultDescription;

export const ROUTES: RouteMeta[] = routesData.routes as RouteMeta[];

export const NAV_ROUTES = ROUTES.filter((r) => r.tool !== null || r.id === 'home');

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Strips the deploy base path and trailing slash, always returning a leading slash. */
export const normalizePath = (raw: string): string => {
  let path = raw || '/';

  if (BASE && path.startsWith(BASE)) {
    path = path.slice(BASE.length) || '/';
  }

  if (!path.startsWith('/')) path = `/${path}`;

  // A trailing slash on "/compress/" should resolve to "/compress".
  if (path.length > 1 && path.endsWith('/')) {
    path = path.replace(/\/+$/, '');
  }

  return path;
};

export const findRoute = (path: string): RouteMeta => {
  const normalized = normalizePath(path);
  return ROUTES.find((r) => r.path === normalized) ?? ROUTES[0];
};

/**
 * Minimal history-based router.
 *
 * Deliberately not react-router: the app needs exactly one thing — a path
 * that changes on navigation and on the browser's back button. A few lines
 * beat a dependency here.
 */
export const useRouter = () => {
  const [path, setPath] = useState(() =>
    typeof window === 'undefined' ? '/' : normalizePath(window.location.pathname)
  );

  useEffect(() => {
    const sync = () =>
      setPath(normalizePath(window.location.pathname));

    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const navigate = useCallback((to: string, options?: { replace?: boolean }) => {
    const target = normalizePath(to);
    if (target === normalizePath(window.location.pathname)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const url = `${BASE}${target}` || '/';

    if (options?.replace) {
      window.history.replaceState({}, '', url);
    } else {
      window.history.pushState({}, '', url);
    }

    setPath(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { path, navigate };
};
