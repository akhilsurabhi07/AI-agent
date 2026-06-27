import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://reshire.in';
  const routes = [
    '',
    '/auth/login',
    '/auth/signup',
    '/blog',
    '/templates',
    '/contact',
    '/privacy',
    '/terms',
    '/refund',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));
}
