import LegacyPage from '@/components/legacy-page';
import routes from '@/lib/legacy-routes.json';
import { notFound } from 'next/navigation';

type RouteEntry = { source: string; route: string };
type Props = { params: Promise<{ slug: string[] }> };

const routeEntries = routes as RouteEntry[];

export default async function LegacyRoute({ params }: Props) {
  const { slug } = await params;
  const routePath = `/${slug.join('/')}`;
  const entry = routeEntries.find((item) => item.route === routePath);

  if (!entry || entry.source === 'index.html') notFound();

  return <LegacyPage htmlPath={entry.source} />;
}

export function generateStaticParams() {
  return routeEntries
    .filter((item) => item.source !== 'index.html' && item.route !== '/')
    .map((item) => ({ slug: item.route.replace(/^\//, '').split('/') }));
}
