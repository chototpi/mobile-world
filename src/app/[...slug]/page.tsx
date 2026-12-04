import LegacyPage from '@/components/legacy-page';
import routes from '@/lib/legacy-routes.json';
import { notFound } from 'next/navigation';
type Props={params:Promise<{slug:string[]}>};
export default async function LegacyRoute({params}:Props){ const {slug}=await params; const path=slug.join('/'); const htmlPath=path.endsWith('.html')?path:`${path}.html`; if(!(routes as {source:string}[]).some(r=>r.source===htmlPath)) notFound(); return <LegacyPage htmlPath={htmlPath}/>; }
export function generateStaticParams(){ return (routes as {source:string}[]).filter(r=>r.source!=='index.html').map(r=>({slug:r.source.split('/')})); }
