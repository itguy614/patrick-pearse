/**
 * Prefix an internal path with the configured base.
 *
 * Astro rewrites imported assets for `base`, but NOT hand-written links — with
 * `base: '/patrick-pearse'` an `href="/officers"` still points at the domain
 * root and 404s. Every internal link therefore goes through here.
 */
const BASE = import.meta.env.BASE_URL;

export function url(path: string): string {
  if (!path.startsWith('/')) return path; // external, mailto:, tel:, #anchor
  const base = BASE.endsWith('/') ? BASE.slice(0, -1) : BASE;
  return `${base}${path}` || '/';
}
