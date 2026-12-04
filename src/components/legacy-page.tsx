"use client";
import { useEffect, useRef, useState } from 'react';

type Props={htmlPath:string};
function assetUrl(raw:string, htmlPath:string){
  if(!raw || /^(https?:|data:|blob:|mailto:|tel:|javascript:|#|pi:\/\/)/i.test(raw)) return raw;
  const clean=raw.split('?')[0]; const query=raw.includes('?')?'?'+raw.split('?').slice(1).join('?'):'';
  if(clean.startsWith('/')) return clean.startsWith('/image/')?clean:clean+query;
  if(/\.html?$/i.test(clean) || clean.endsWith('/')){
    const dir=htmlPath.includes('/')?htmlPath.slice(0,htmlPath.lastIndexOf('/')+1):'';
    const resolved=(dir+clean).replace(/^(\.\/)+/,'');
    return '/'+resolved+query;
  }
  // Images omitted from the transfer archive are expected under public/image.
  if(/\.(png|jpe?g|gif|webp|svg|ico|avif)$/i.test(clean)) return '/image/'+clean.split('/').pop()+query;
  return '/'+clean.replace(/^\.\//,'')+query;
}

export default function LegacyPage({htmlPath}:Props){
 const root=useRef<HTMLDivElement>(null); const [error,setError]=useState('');
 useEffect(()=>{
  let cancelled=false; const addedNodes:(Element|HTMLElement)[]=[];
  const run=async()=>{
   try{
    const response=await fetch('/legacy-html/'+htmlPath,{cache:'no-store'});
    if(!response.ok) throw new Error(`Không tải được trang nguồn (${response.status}): ${htmlPath}`);
    const source=await response.text(); const doc=new DOMParser().parseFromString(source,'text/html');
    if(cancelled || !root.current) return;
    document.title=doc.title||'Pay Of Pi';
    // Carry page-level body attributes/styles across during the compatibility phase.
    for(const attr of Array.from(doc.body.attributes)){ if(attr.name==='style') root.current.setAttribute('style',attr.value); }
    const markup=doc.body.innerHTML;
    root.current.innerHTML=markup;
    // Resolve local links relative to the original HTML file, not the current Next route.
    root.current.querySelectorAll<HTMLElement>('[src],[href],[poster]').forEach(el=>{
      for(const attr of ['src','href','poster']){ const value=el.getAttribute(attr); if(value) el.setAttribute(attr,assetUrl(value,htmlPath)); }
    });
    // Re-add CSS links and inline styles from the source head.
    for(const node of Array.from(doc.head.querySelectorAll('link[rel="stylesheet"],style'))){
      const clone=node.cloneNode(true) as HTMLElement;
      if(clone instanceof HTMLLinkElement){ clone.href=assetUrl(clone.getAttribute('href')||'',htmlPath); }
      document.head.appendChild(clone); addedNodes.push(clone);
    }
    // Execute scripts in their original order after the legacy markup exists.
    const scripts=[...Array.from(doc.head.querySelectorAll('script')), ...Array.from(doc.body.querySelectorAll('script'))];
    for(const oldScript of scripts){
      if(cancelled) return;
      const script=document.createElement('script');
      for(const attr of Array.from(oldScript.attributes)){
       if(attr.name==='src') script.src=assetUrl(attr.value,htmlPath); else script.setAttribute(attr.name,attr.value);
      }
      if(oldScript.src){ script.async=false; await new Promise<void>((resolve)=>{ script.onload=()=>resolve(); script.onerror=()=>resolve(); document.body.appendChild(script); addedNodes.push(script); }); }
      else { script.text=oldScript.textContent||''; document.body.appendChild(script); addedNodes.push(script); }
    }
   }catch(e){ if(!cancelled) setError(e instanceof Error?e.message:'Không thể tải trang'); }
  };
  run();
  return ()=>{cancelled=true; addedNodes.forEach(n=>n.remove()); if(root.current) root.current.innerHTML='';};
 },[htmlPath]);
 return <><div id="legacy-root" ref={root}/>{error&&<div style={{padding:20,color:'#b42318'}}>{error}</div>}</>;
}
