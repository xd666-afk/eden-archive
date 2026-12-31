/* Explicit route hierarchy. Browser history supplies the real previous document. */
(()=>{
 const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)');
 /* One column per site, in the order shown in the public sites menu.
    Subtabs stay on their parent page. Detail views have an explicit depth. */
 const sections={
   archive:['0','1','2','3','4','5'],
   council:['offices','records','procedure'],
   library:['shelf','rack','search','desk'],
   radio:['listen','editions','search'],
   measure:['clock','standards','campus','calendar','service','supply'],
   transport:['home','map','stations','fleet','wallet'],
   space:['system','objects','ephemeris','history','questions'],
   services:['hall','permits','help','cases'],
   post:['home','send','track','offices','mail'],
   bank:['home','online','business','currency','finance','branches','guide','rights','news'],
   memorial:['home','chronology','people','ark','collection','life','events','research','visit','notices']
 };
 const details={
   council:{office:['offices',1],record:['records',1]},
   library:{book:['shelf',1],read:['shelf',2],hit:['shelf',2],passage:['shelf',2],resume:['shelf',2],mark:['shelf',2]},
   transport:{journey:['home',1]},
   space:{body:['objects',1],question:['questions',1]},
   services:{profile:['hall',1],apply:['permits',1],request:['help',1],review:['permits',2],verify:['help',2],case:['cases',1]},
   post:{review:['send',1],item:['mail',1]},
   bank:{overview:['online',1],assets:['online',1],transfer:['online',1],savings:['online',1],
     activity:['online',1],card:['online',1],requests:['online',1],orders:['online',2],order:['online',3],
     receipt:['online',2],apply:['online',2],request:['online',3],payment:['business',1],payroll:['business',1],
     stages:['business',1],credit:['business',1],journal:['business',1],filings:['business',1],deal:['business',2],
     file:['business',2],filing:['business',3],voucher:['business',2],notice:['news',1],branch:['branches',1]},
   memorial:{year:['chronology',1],person:['people',1],item:['collection',1],event:['events',1],study:['research',1],notice:['notices',1]}
 };
 const sites=Object.keys(sections);
 const base=new URL('../',document.currentScript.src).pathname;
 function route(url){
   if(!url)return null;
   const {origin,pathname,hash}=new URL(url,location.href);
   if(origin!==location.origin||!pathname.startsWith(base))return null;
   const path=pathname.slice(base.length).replace(/index\.html$/,'').replace(/\/$/,'');
   if(!path)return {site:'index'};
   const site=path==='gov'?'archive':path.startsWith('gov/')?path.slice(4):'';
   if(!sites.includes(site))return null;
   const [key=sections[site][0],id,sub,...tail]=hash.slice(1).split('?')[0].split('/').filter(Boolean);
   const [parent,depth]=Object.hasOwn(details[site]||{},key)?details[site][key]:[key,site==='archive'&&id?1:0];
   const tab=Math.max(0,sections[site].indexOf(parent));
   // These pages open directly on their first selected item.
   let item=id||({standards:'length',stations:'landing',fleet:'heavy',objects:'all',ephemeris:'compare',history:'stages'}[key]||'');
   if(key==='listen'||key==='search')item=''; // playback and typing are immediate
   if(key==='rack')item=id==='books'||window.Eden?.books?.some(b=>b.id===id)?'books':'';
   const part=site==='bank'&&!depth?[item,sub].join('/'):depth?[key,item,sub,...tail].join('/'):item;
   return {site,tab,depth,key,part,item,sub};
 }
 // Read secondary navigation in its actual display order (including vehicles and stops).
 function order(a,b){
   if(a.site==='bank'&&a.depth===1){
     const keys=Object.keys(details.bank);
     return keys.indexOf(b.key)-keys.indexOf(a.key);
   }
   if(a.key==='body'&&b.key==='body'){
     const index=id=>window.NovaSol?.findIndex(o=>o.id===id)??0;
     return index(b.item)-index(a.item);
   }
   if(a.key==='question'&&b.key==='question')return Number(b.item)-Number(a.item);
   if(a.depth===2&&a.item===b.item)return Number(b.sub)-Number(a.sub);
   if(a.key==='rack')return b.item?1:-1;
   const ids=Array.from(document.querySelectorAll('.units-nav a,.place-index a,.periods a,.subnav a'),link=>link.hash.split('/')[1]);
   return ids.includes(a.item)&&ids.includes(b.item)?ids.indexOf(b.item)-ids.indexOf(a.item):0;
 }
 function direction(from,to,step=0,historyStep=0){
   const a=route(from),b=route(to);
   if(!a||!b)return false;
   let delta=0;
   if(a.site!==b.site){
     if(a.site==='index'||b.site==='index')delta=a.site==='index'?1:-1;
     else step=sites.indexOf(b.site)-sites.indexOf(a.site);
   }else if(a.site!=='index'&&!step){
     delta=b.depth-a.depth;
     if(!delta){
       step=b.tab-a.tab;
       if(!step&&a.part!==b.part)step=order(a,b)||historyStep||1;
     }
   }
   if(!delta&&!step)return false;
   root.dataset.sweep=delta>0?'in':delta<0?'out':'peer';
   root.dataset.flow=(delta||step)<0?'back':'forward';
   return true;
 }
 // Constant radius. Only the centre translates. The leading edge sits on this same circle.
 function geometry(){
   const r=Math.ceil(Math.max(innerHeight*1.25,innerWidth*.82));
   const sag=r-Math.sqrt(r*r-innerHeight*innerHeight/4);
   root.style.setProperty('--radius',r+'px');
   root.style.setProperty('--travel',(innerWidth+sag+12)+'px');
 }
 geometry();addEventListener('resize',geometry);
 const position=()=>window.navigation?.currentEntry?.index??0;
 let last=location.href,index=position(),active,revision=0,trace;
 function sync(){
   last=location.href;
   index=position();
 }
 window.navigation?.addEventListener('currententrychange',event=>{
   if(event.navigationType==='replace')sync();
 });
 function observe(vt){
   active=vt;
   vt.ready.catch(()=>{}); // interrupted by another selection
   const done=()=>{if(active===vt)active=null};
   vt.finished.then(done,done);
   return vt;
 }
 function cancel(){
   active?.skipTransition();
   active=null;
   trace?.remove();
 }
 // Fallback for browsers without snapshots. Keep links synchronous and sweep over
 // the live page. Local category switches draw only over the affected panel.
 function rule(box){
   if(!document.body||reduced.matches)return;
   trace?.remove();
   const el=document.createElement('div');
   el.className=box?'eds-panel-rule':'eds-page-rule';
   el.setAttribute('aria-hidden','true');
   if(box){
     const rect=box.getBoundingClientRect();
     if(!rect.width||!rect.height)return;
     const top=Math.max(0,rect.top),bottom=Math.min(innerHeight,rect.bottom);
     if(bottom<=top)return;
     Object.assign(el.style,{left:rect.left+'px',top:top+'px',width:rect.width+'px',height:(bottom-top)+'px'});
   }
   trace=el;
   document.body.append(el);
   const remove=()=>{el.remove();if(trace===el)trace=null};
   el.addEventListener('animationend',remove,{once:true});
   el.addEventListener('animationcancel',remove,{once:true});
   if(el.getAnimations&&!el.getAnimations().length)remove();
 }
 window.edsPanel=(box,button)=>{
   if(!box||!button||reduced.matches)return;
   let step=button;
   if(typeof button!=='number'){
     const buttons=[...button.parentElement.querySelectorAll('button')];
     const from=buttons.findIndex(b=>b.matches('[aria-pressed=true],.active'));
     step=buttons.indexOf(button)-from;
     if(from<0||!step)return;
   }
   cancel();
   root.dataset.flow=step<0?'back':'forward';
   requestAnimationFrame(()=>{if(box.isConnected&&!active)rule(box)});
 };
 // On a hash replacement, currententrychange may already have committed the new URL.
 // A hashchange caller can still supply the document's previous URL for the sweep.
 window.edsTurn=(paint,step=0,from=last)=>{
   cancel();
   const ticket=++revision;
   const animate=!reduced.matches&&direction(from,location.href,step,position()-index);
   sync();
   if(!animate||!document.startViewTransition){
     paint();
     if(animate)rule();
     return {ready:Promise.resolve(),finished:Promise.resolve(),skipTransition(){}};
   }
   return observe(document.startViewTransition(()=>{if(revision===ticket)paint()}));
 };
 // pagereveal covers both a new document and a page restored from the back/forward cache.
 function reveal(event){
   sync();
   const vt=event.viewTransition,activation=window.navigation?.activation;
   const from=activation?.from?.url||document.referrer;
   if(reduced.matches||activation?.navigationType==='reload'||!from||!direction(from,last)){
     vt?.skipTransition();
     return;
   }
   geometry();
   if(vt)observe(vt);
   else rule();
 }
 if('onpagereveal' in window)addEventListener('pagereveal',reveal);
 else addEventListener('pageshow',reveal);
 addEventListener('pagehide',cancel);
 reduced.addEventListener('change',()=>{if(reduced.matches)cancel()});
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
