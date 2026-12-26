/* Explicit route hierarchy. Browser history supplies the real previous document. */
(()=>{
 const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const rank=url=>{
   const {pathname,hash}=new URL(url,location.href);
   if(!pathname.includes('/gov/'))return 0;
   const [page,id]=hash.slice(1).split(/[/?]/);
   if(['read','hit','resume'].includes(page))return 4;
   if(['book','office','record','journey'].includes(page)||(['stations','fleet','supply','standards'].includes(page)&&id))return 3;
   return ['','0','offices','shelf','clock','home','listen'].includes(page)?1:2;
 };
 let last=location.href,active;
 function direction(from,to){
   const delta=rank(to)-rank(from);
   root.dataset.sweep=delta>0?'in':delta<0?'out':'peer';
 }
 // Constant radius. Only the centre translates. The leading edge sits on this same circle.
 function geometry(){
   const r=Math.ceil(Math.max(innerHeight*1.25,innerWidth*.82));
   const sag=r-Math.sqrt(r*r-innerHeight*innerHeight/4);
   root.style.setProperty('--radius',r+'px');
   root.style.setProperty('--travel',(innerWidth+sag+12)+'px');
 }
 geometry();addEventListener('resize',geometry);
 window.edsTurn=paint=>{
   active?.skipTransition();
   direction(last,location.href);last=location.href;
   if(reduced.matches||!document.startViewTransition||root.dataset.sweep==='peer'){
     paint();return {ready:Promise.resolve(),finished:Promise.resolve(),skipTransition(){}};
   }
   const vt=active=document.startViewTransition(paint);
   vt.ready.catch(()=>{});return vt;
 };
 addEventListener('pagereveal',e=>{
   last=location.href;
   if(!e.viewTransition)return;
   const from=window.navigation?.activation?.from?.url;
   if(!from||reduced.matches)return e.viewTransition.skipTransition();
   geometry();direction(from,last);
   if(root.dataset.sweep==='peer')e.viewTransition.skipTransition();
 });
 let failed=false,loader,pending=0;
 function status(){
   if(!document.body)return;
   loader??=document.createElement('div');
   loader.className='eds-wait';loader.setAttribute('role','status');
   if(failed){
     loader.innerHTML='部分资源未能载入 <button type="button">重新载入</button>';
     loader.querySelector('button').onclick=()=>location.reload();
   }else{
     loader.setAttribute('aria-label','载入中');
     // Nine orbital tracks, the two outer bodies share the last track.
     loader.innerHTML='<svg viewBox="-66 -66 132 132" aria-hidden="true"><circle r="5" fill="#ff7338"/>'+
       Array.from({length:9},(_,i)=>{
         const r=11+6*i;
         return '<circle r="'+r+'" fill="none" stroke="#a8b9be" stroke-opacity=".43"/><g style="animation-duration:'+(1.4+i*.65)+'s;animation-delay:-'+(i*1.73)+'s"><circle cx="'+r+'" r="'+(i===6?3.5:2.2)+'" fill="'+(i===3?'#ff7338':'#e9ebe6')+'"/>'+(i===8?'<circle cx="59" cy="6" r="2" fill="#e9ebe6"/>':'')+'</g>';
       }).join('')+'</svg>';
   }
   document.body.append(loader);
 }
 addEventListener('error',e=>{
   if(e.target?.matches?.('script[src],link[rel=stylesheet],img:not([loading=lazy])')){failed=true;status()}
 },true);
 addEventListener('DOMContentLoaded',()=>{
   if(failed||pending||document.readyState!=='complete'&&[...document.images].some(i=>!i.complete&&i.loading!=='lazy'))status();
 });
 function finish(){
   if(!loader||failed||pending||document.readyState!=='complete')return;
   const el=loader;
   if(reduced.matches||!el.animate)el.remove();
   else el.animate([{opacity:1},{opacity:0}],300).finished.then(()=>{if(!failed)el.remove()});
 }
 addEventListener('load',finish);
 window.edsLoad=promise=>{
   pending++;
   if(document.readyState!=='loading')status();
   return promise.catch(error=>{failed=true;status();throw error}).finally(()=>{pending--;finish()});
 };
 window.edsError=()=>{failed=true;status()};
})();
