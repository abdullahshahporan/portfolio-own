import type { MetadataRoute } from 'next';
import { projects } from '@/data/projects';
import { site } from '@/data/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/projects', '/research', '/about', '/contact'].map((p) => ({ url: `${site.url}${p}` }));
  return [...pages, ...projects.map((p) => ({ url: `${site.url}/projects/${p.slug}` }))];
}
