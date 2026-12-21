
/* 图书馆斜列阅览架，位置和抽出行程分别控制。 */
(() => {
 const E=Eden,still=E.prefersStill,pad=E.pad;
 const positions={references:2,books:2};
 let listMode=false;
 const signs=['map','planet','city','file','nature','compass','nature','planet','nature','stars','map','council'];
 E.mountRack=(main,which,start)=>{
 const fiction=which==='books'||E.books.some(b=>b.id===which),group=fiction?'books':'references';
 const items=fiction?E.books:E.references,ids=items.map((_,i)=>i),last=items.length-1;
 const title=i=>items[i].name,thumb=i=>E.image(items[i].cover,true);
 const roles=items.map(b=>b.type);
 const sig=i=>E.symbol(fiction?['compass','nature','city','city','city','map'][i]:signs[i]);
 const code=i=>(fiction?'EL':'EA')+' / '+pad(i+1);
 const href=i=>items[i].unavailable?'#rack':start(items[i]);
 const go=i=>{if(!items[i].unavailable)location.hash=href(i)};
 const requested=items.findIndex(b=>b.id===which);
 let rackIndex=requested<0?positions[group]:requested;
 document.title='馆藏书架 | 伊顿图书馆';
 document.body.classList.add('stack-room');
 main.innerHTML=`<section class="stack-space">
   <div class="stack-bar wrap">
    <div class="stack-title">${E.symbol('shelf')}<h1>馆藏书架</h1></div>
    <div class="stack-tabs"><a href="#rack" ${!fiction?'aria-current="page"':''}>专题文献 <sup>${pad(E.references.length)}</sup></a>
    <a href="#rack/books" ${fiction?'aria-current="page"':''}>馆藏图书 <sup>${pad(E.books.length)}</sup></a></div>
    <button class="stack-toggle" aria-label="切换书架与网格"></button>
   </div>
   <div class="rack-host"></div>
   <div class="stack-list wrap"></div>
 </section>`;
 const grid=main.querySelector('.rack-host'),listGrid=main.querySelector('.stack-list'),toggle=main.querySelector('.stack-toggle');
 listGrid.innerHTML=items.map((b,i)=>`<a href="${href(i)}" class="stack-item"><img alt="" src="${thumb(i)}"><span><small>${code(i)}　·　${b.type}</small><b>${b.name}</b></span>${E.icon('go')}</a>`).join('');
 grid.innerHTML=`<div class="rack" tabindex="0" role="region" aria-label="馆藏书架，用滚轮或方向键选择，回车查阅">
 <div class="workbench" aria-hidden="true"><div class="survey"></div>
  <div class="rackFloor"></div><div class="guideRail"></div><div class="stack-cross"></div>
  <div class="stack-imprint"><span>${E.symbol('shelf')}</span>EDEN　/　LIBRARY　 <i></i></div>
 </div>
 <div class="rackTrack">${items.map((b,i)=>`<button type="button" tabindex="-1" aria-label="选择${title(i)}" class="plate" style="z-index:${30-i}">
  <span class="cassette"><img src="${thumb(i)}" draggable="false" alt="">
   <span class="binding">${sig(i)}<i></i><span>${pad(i+1)}</span></span><span class="stripe"></span>
   <span class="film"><b>${title(i).replace(/^伊顿/,'')}</b><em>${b.type}　/　${b.edition}</em></span>
  </span></button>`).join('')}</div>
 <div class="locatorLine"></div>
 <div class="rackScale" role="group" aria-label="选择馆藏编号">${items.map((b,i)=>`<button tabindex="-1" aria-label="${pad(i+1)} ${b.name}">${pad(i+1)}</button>`).join('')}</div>
 <div class="rackInfo"><div class="rackKey"></div><h2 aria-live="polite"></h2><p></p>
 <div class="rackActions"><button aria-label="上一份">${E.icon('back')}</button><button aria-label="下一份">${E.icon('arrow')}</button><button class="readFile"></button></div></div>
 <div class="rackHint">移至上下边缘切换　 /　 移回中央停靠</div></div>`;
 const stage=grid.firstElementChild,plates=[...stage.querySelectorAll('.plate')],ticks=[...stage.querySelectorAll('.rackScale button')];
 const [prev,next,read]=stage.querySelectorAll('.rackActions button');
 const bench=stage.querySelector('.workbench'),survey=bench.querySelector('.survey');
 const layers=new Map();
 function project(n){
  if(!layers.has(n)){
   const sheet=new Image();sheet.alt='';sheet.src=E.image(items[n].cover);
   survey.append(sheet);layers.set(n,sheet);
  }
  layers.forEach((sheet,k)=>sheet.classList.toggle('lit',k===n));
  survey.style.setProperty('--pan',(n%5-2)*2+'%');
 }
 const offsets=ids.map(()=>0)
 let pullStart=null,pullFrom=0
 let pos=rackIndex,draw=0,frame=0,then=0,idle=0,held=null,block=false,wheelAt=-Infinity,delta=0
 function paint(){
  bench.style.setProperty('--travel',(-pos*.24)+'')
  bench.style.setProperty('--lamp',draw)
  plates.forEach((node,i)=>{
   const d=i-pos,far=Math.max(0,d),rise=d/(1+.033*far),pop=offsets[i]
   const x=rise*17+pop*87,y=-rise*18.8+pop*11
   node.style.transform='translate('+x+'%,'+y+'%) scale('+(1-.028*far+pop*.055)+')'
   node.style.opacity=Math.max(.05,1-far*.092)
   node.style.setProperty('--out',pop)
   ticks[i].style.transform='translateY('+(-100*d)+'%) scale('+(1+.68*Math.max(0,1-Math.abs(d)))+')'
   ticks[i].style.opacity=Math.max(0,1-Math.abs(d)*.155)
   ticks[i].style.pointerEvents=Math.abs(d)>5.9?'none':'auto'
  })
 }
 let speed=0,pendingSpeed=0,hoverTimer=0
 function halt(){
  clearTimeout(hoverTimer);hoverTimer=0
  if(!speed)return
  speed=0
  idle=performance.now()+125
 }
 function step(now){
  const dt=Math.min(50,now-then);then=now
  if(speed){
   if(!stage.isConnected||still.matches)halt()
   else if(Math.max(...offsets)<.24){
    pos=Math.max(0,Math.min(last,pos+speed*dt/1000))
    select(Math.round(pos),false,true)
    if(pos===0||pos===last)halt()
   }
  }
  const pulling=!speed&&now>=idle&&!held
  const dest=pulling?1:0
  if(pulling){
   if(pullStart===null){pullStart=now;pullFrom=draw}
   const t=Math.min(1,(now-pullStart)/560)
   // Peak speed at one third of the stroke, then coast to rest.
   draw=1-(1-pullFrom)*(1-t)**3*(1+3*t)
  }else{
   pullStart=null
   draw*=Math.exp(-dt/42)
  }
  if(Math.abs(draw-dest)<.0001)draw=dest
  offsets.forEach((v,i)=>{offsets[i]=i===rackIndex?draw:v<.002?0:v*Math.exp(-dt/47)})
  if(!speed&&(Math.max(...offsets)<.24||pulling))pos+=(rackIndex-pos)*(1-Math.exp(-dt/70))
  if(!speed&&Math.abs(pos-rackIndex)<.002)pos=rackIndex
  paint()
  frame=pos!==rackIndex||draw!==dest||offsets.some((v,i)=>i!==rackIndex&&v>0)||(!pulling&&!held)?requestAnimationFrame(step):0
 }
 function run(){
  if(still.matches){pos=rackIndex;draw=1;offsets.fill(0);offsets[rackIndex]=1;paint();return}
  if(!frame){then=performance.now();frame=requestAnimationFrame(step)}
 }
 function select(n,first=false,auto=false){
  if(!auto)halt()
  n=Math.min(last,Math.max(0,n))
  if(!first&&n===rackIndex)return
  if(!first){
   const old=plates[rackIndex]
   old.classList.remove('chosen')
   draw=0
  }
  positions[group]=rackIndex=n
  project(n)
  pullStart=null
  idle=performance.now()+(first?330:255)
  plates.forEach((el,i)=>{
   el.classList.toggle('chosen',i===n)
   ticks[i].classList.toggle('current',i===n)
   ticks[i].setAttribute('aria-pressed',String(i===n))
  })
  prev.disabled=n===0;next.disabled=n===last
  const info=stage.querySelector('.rackInfo')
  info.querySelector('h2').textContent=title(n);info.querySelector('p').textContent=items[n].desc; read.disabled=!!items[n].unavailable;read.innerHTML=(read.disabled?'暂缺正文':href(n).startsWith('#resume')?'继续阅读':'开始阅读')+E.icon('go');
  info.querySelector('.rackKey').textContent=code(n)+'　 ·　'+roles[n]
  if(!still.matches)info.animate([{opacity:.4,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:210})
  run()
 }
 function open(){halt();if(stage.isConnected)go(rackIndex)}
 plates.forEach((el,i)=>{
  el.onclick=()=>{if(!block)i===rackIndex?open():select(i)}
  ticks[i].onclick=()=>select(i)
 })
 prev.onclick=()=>select(rackIndex-1);next.onclick=()=>select(rackIndex+1);read.onclick=open
 stage.onwheel=e=>{
  if(e.ctrlKey)return
  halt()
  e.preventDefault()
  const v=(Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX)*(e.deltaMode?32:1)
  const now=performance.now()
  if(now-wheelAt<65)return
  if(delta*v<0)delta=0
  delta+=v
  if(Math.abs(delta)>=26){select(rackIndex+Math.sign(delta));wheelAt=now;delta=0}
 }
 stage.onkeydown=e=>{
  if(e.key==='Enter'&&e.target===stage){e.preventDefault();open();return}
  const n={ArrowUp:rackIndex+1,ArrowRight:rackIndex+1,ArrowDown:rackIndex-1,ArrowLeft:rackIndex-1,Home:0,End:last}[e.key]
  if(typeof n==='number'){e.preventDefault();select(n)}
 }
 stage.onpointerdown=e=>{
  halt()
  block=false
  if(e.button||e.target.closest('.rackInfo,.rackScale'))return
  held={id:e.pointerId,x:e.clientX,y:e.clientY,start:rackIndex}
 }
 stage.onpointermove=e=>{
  if(!held){
   if(e.pointerType!=='mouse'||e.buttons||still.matches||!stage.isConnected||document.activeElement===input||e.target.closest('.rackActions button,.rackScale button'))return halt()
   const r=stage.getBoundingClientRect(),band=Math.min(110,r.height*.15)
   const top=e.clientY-r.top,bottom=r.bottom-e.clientY
   const intensity=1-Math.min(top,bottom)/band,dir=bottom<top?1:-1
   if(intensity<=0||(dir>0?pos>=last:pos<=0))return halt()
   pendingSpeed=dir*(.55+5*intensity**1.35)
   if(speed)speed=pendingSpeed
   else if(!hoverTimer)hoverTimer=setTimeout(()=>{
    hoverTimer=0
    if(!!stage.isConnected&&!still.matches){speed=pendingSpeed;run()}
   },130)
   return
  }
  if(held?.id!==e.pointerId)return
  const dist=e.clientY-held.y-(e.clientX-held.x)*.65
  if(!block&&Math.abs(dist)<7)return
  block=true;stage.setPointerCapture(e.pointerId)
  select(held.start+Math.round(dist/45));run()
 }
 stage.onpointerup=stage.onpointercancel=e=>{
  if(held?.id!==e.pointerId)return
  held=null
  if(block){idle=performance.now()+110;run()}
 }
 stage.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||still.matches)return
  const r=stage.getBoundingClientRect()
  survey.style.translate=((e.clientX-r.left)/r.width-.5)*14+'px '+((e.clientY-r.top)/r.height-.5)*10+'px'
 })
 stage.onpointerleave=()=>{halt();survey.style.translate='0px 0px'}
 window.addEventListener('blur',halt)
 const search=document.createElement('div')
 search.className='rackSearch'
 search.innerHTML='<input type="search" placeholder="检索本架" aria-label="检索本架" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="rackMatches" aria-autocomplete="list"><div id="rackMatches" role="listbox" hidden></div>'
 toggle.before(search)
 const input=search.firstElementChild,list=search.lastElementChild
 const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 const docs=ids.map((id,i)=>({i,name:clean(title(id)),topic:clean(roles[i]),body:clean(items[id].chapters.map(c=>c.head+c.body.join('')).join(''))}))
 let matches=[],active=0
 function closeList(){
  list.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant')
 }
 function highlight(i){
  active=i
  Array.from(list.children).forEach((row,k)=>row.setAttribute('aria-selected',String(k===i)))
  input.setAttribute('aria-activedescendant',list.children[i].id)
  list.children[i].scrollIntoView({block:'nearest'})
 }
 function choose(i){
  if(listMode)toggle.click();select(matches[i].i);input.value='';input.blur();stage.focus({preventScroll:true})
 }
 function lookup(){
  const q=clean(input.value)
  if(!q)return closeList()
  matches=docs.map(({i,name,topic,body})=>{
   let k=0
   for(const c of name)if(c===q[k])k++
   const score=q===(fiction?'el':'ea')+pad(i+1)||q===pad(i+1)||q===String(i+1)?6:
    name===q?5:name.includes(q)?4:k===q.length?3:topic.includes(q)?2:body.includes(q)?1:0
   return {i,score}
  }).filter(m=>m.score).sort((a,b)=>b.score-a.score)
  list.replaceChildren()
  matches.forEach(({i},k)=>{
   const row=document.createElement('div')
   row.id='match-'+i;row.setAttribute('role','option')
   row.textContent=code(i)+'　'+title(ids[i])
   row.onclick=()=>choose(k);list.append(row)
  })
  if(!matches.length)list.textContent='未找到匹配文献'
  list.hidden=false;input.setAttribute('aria-expanded','true')
  if(matches.length)highlight(0)
  else input.removeAttribute('aria-activedescendant')
 }
 list.onmousedown=e=>e.preventDefault()
 input.onfocus=()=>{halt();lookup()}
 input.oninput=lookup;input.onblur=closeList
 input.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();input.value='';input.blur();return}
  if(list.hidden||!matches.length)return
  if(e.key==='Enter')choose(active)
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();highlight((active+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length)
  }
 }

 const setMode=()=>{
   halt();grid.hidden=listMode;listGrid.hidden=!listMode;
   toggle.innerHTML=E.icon(listMode?'index':'list')+'<span>'+(listMode?'书架':'网格')+'</span>';
   toggle.setAttribute('aria-pressed',String(listMode));
   if(!listMode)run();
 };
 toggle.onclick=()=>{listMode=!listMode;setMode()};
 const freeze=()=>{if(document.hidden)halt()};
 document.addEventListener('visibilitychange',freeze);
 paint();select(rackIndex,true);setMode();
 return ()=>{halt();cancelAnimationFrame(frame);window.removeEventListener('blur',halt);document.removeEventListener('visibilitychange',freeze)};
 };
})();
