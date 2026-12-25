import type { MetadataRoute } from 'next';
import { projects } from '@/data/projects';
import { site } from '@/data/site';

export default function sitemap(): MetadataRoute.Sitemap {
  // One page plus a case study per project; the old section pages only redirect to the homepage.
  return [{ url: site.url }, ...projects.map((p) => ({ url: `${site.url}/projects/${p.slug}` }))];
}
