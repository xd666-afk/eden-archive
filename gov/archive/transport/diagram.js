const RailMap=(()=>{
 const {route,ids,name,code,active,hm,day,date,DAY,now,train}=Rail;
 const P={landing:[839,256],harbor:[918,172],grain:[769,351],ridge:[664,397],plain:[335,397],west:[92,233],lake:[345,94],north:[527,94],east:[747,142],gorge:[175,146],mesa:[193,334],water:[454,397],shed:[561,397]};
 const labels={west:[0,-36],east:[7,-34],landing:[39,43],harbor:[0,-35],grain:[18,40],mesa:[-29,40],gorge:[-3,-30],north:[0,-32],lake:[0,-32]};
 const bends={'landing.east':[[839,209],[772,142]],'east.north':[[633,142],[585,94]],'lake.gorge':[[227,94]],'gorge.west':[[92,229]],'west.mesa':[[137,278]],'mesa.plain':[[256,397]],'ridge.grain':[[723,397]],'grain.landing':[[839,281]],'landing.harbor':[[918,177]]};
 function link(a,b,line){
   if(line==='E')return a==='landing'?[P.landing,[826,215],[753,142],P.east]:link(b,a,line).reverse();
   return [P[a],...(bends[a+'.'+b]||bends[b+'.'+a]?.slice().reverse()||[]),P[b]];
 }
 function position(pts,r){
   const lens=pts.slice(1).map(([x,y],i)=>Math.hypot(x-pts[i][0],y-pts[i][1]));
   let dist=r*lens.reduce((a,b)=>a+b,0);
   for(let i=0;i<lens.length;i++){
     if(dist<=lens[i]||i===lens.length-1){
       const u=dist/lens[i];return pts[i].map((a,j)=>a+(pts[i+1][j]-a)*u);
     }
     dist-=lens[i];
   }
   return pts[0];
 }
 function contours(){
   let markup='';
   for(let i=1;i<=16;i++){
     const pts=[];
     for(let j=0;j<=156;j++){
       const a=Math.PI*j/78,amp=1+.036*Math.sin(a*7+i*.25)+.029*Math.cos(a*11)+.013*Math.cos(a*19+i*.38);
       let x=(74+i*15)*amp*Math.cos(a),y=(14+i*5.3)*Math.sin(a)*amp+Math.sin(x*.03+i*.09)*7+x*.064;
       pts.push(Math.round(454+x)+','+Math.round(242+y));
     }
     markup+='<polygon points="'+pts.join(' ')+'" opacity="'+(i%4===0 ? .85 : .42)+'"/>';
   }
   return markup;
 }
 const land=contours();
 function draw(mini=false){
   const lines=Object.entries(route).map(([k,l])=>{
     const pts=l.path.slice(1).flatMap((b,i)=>link(l.path[i],b,k));
     return `<polyline data-line="${k}" points="${pts.join(' ')}" fill="none" stroke="${l.color}" stroke-width="${mini?9:6}" stroke-linejoin="round"/>`;
   }).join('');
   const nodes=ids.map((k,i)=>{
     const [x,y]=P[k],[u,v]=labels[k]||[0,46];
     const major=i<6;
     if(mini&&!major)return '';
     const ring=`<circle r="${major?14:9}" fill="#111920" stroke="#eaf0ed" stroke-width="4"/>${major?'<circle fill="#f6f6ed" r="6"/>':''}`;
     const t=`<text x="${u}" y="${v}" dominant-baseline="central" text-anchor="middle" font-size="${mini?34:major?23:18}" font-weight="${major?700:500}">${name(k)}</text>`;
     const content=ring+t+'<circle r="22" fill="transparent"/>';
     return `<g transform="translate(${x} ${y})" class="station st-${k} ${major?'major':'minor'}">${mini?content:'<a href="#stations/'+k+'" aria-label="查看'+name(k)+'换乘指引">'+content+'</a>'}</g>`;
   }).join('');
   return `<svg viewBox="0 0 1000 490" class="rail-map ${mini?'mini':''}" aria-label="环山铁路示意图，从登陆城经东门镇、北原镇、西港、南原、铁岭、穗城回到登陆城，另有新港联络线">
   <g fill="none" stroke="#48565b" stroke-width="1">${land}</g>
   <path d="M971 0L951 41 962 74 939 98 947 131 970 149 946 199 913 218 923 227 890 252 917 270 880 300 902 332 863 350 825 408 801 395 731 464 686 454 651 490H1000V0Z M0 100L55 153 27 181 65 215 43 230 71 278 37 269 0 247Z" fill="#213849" stroke="#446072" stroke-width="2"/>
   <path d="M295 119l35-6 25 3 17 13-13 6-24-9-26 7-17-5z" fill="#446072"/>
   <g fill="#9ca9ae" text-anchor="middle"><path fill="none" stroke="#819293" stroke-width="2" d="M410 222l17-18 9 10 17-23 23 31m-13-17 9-11 26 28"/>
   <text x="455" y="263" font-weight="bold" letter-spacing="7" font-size="${mini?25:22}">朱庇特山系</text></g>
   ${lines}<g class="vehicles" aria-hidden="true"></g>${nodes}</svg>`;
 }
 const legend=()=>Object.entries(route).map(([key,l])=>`<span style="--track:${l.color}"><i></i>${l.name}</span>`).join('');
 // 短线班次稀疏。按图上时刻取后续始发，跨过末班后接下一日。
 function departures(line,t){
   const today=day(t),minute=t-today*DAY;
   return Rail.trains.filter(s=>s.line===line).map(s=>{
     const origin=s.start>minute?today:today+1;
     return {s,origin,at:origin*DAY+s.start};
   }).sort((a,b)=>a.at-b.at).slice(0,4);
 }
 function upcomingRows(upcoming,t){
   if(!upcoming.length)return '';
   return `<section class="next-runs" aria-label="后续始发"><h2>后续始发</h2>${upcoming.map(({s,origin,at})=>
     `<button data-train="${s.no}/${origin}" style="--track:${route[s.line].color}"><strong>${s.no}</strong><span>${name(s.first)} → ${name(s.last)}</span><em>${hm(at)}<small>${Rail.clockLabel(at,day(t))}开</small></em></button>`
   ).join('')}</section>`;
 }
 function page(selected='',origin){
   const start=now(),base=day(start)*DAY;
   let sim=null,speed=false,filter='',frame=0,prev='',runKey='',stamp=performance.now(),drag=null,zoom=1,lastUpdate=0;
   const sel=train(selected);
   if(sel&&Number.isInteger(origin)&&Math.abs(origin-day(start))<40){
     runKey=sel.no+'@'+origin;
     if(start<sel.start+origin*DAY||start>=sel.end+origin*DAY)sim=sel.start+origin*DAY;
   }
   const main=document.querySelector('main');
   main.innerHTML=`<section class="wrap sub mapping"><div class="subhead"><div><div class="eyebrow">NETWORK　/　01</div><h1>环线运行图</h1></div><div class="map-time"></div></div>
   <div class="track-filters"><button data-route="" aria-pressed="true">全网</button>${Object.entries(route).map(([k,l])=>`<button data-route="${k}" aria-pressed="false" style="--track:${l.color}"><i></i>${l.name}</button>`).join('')}</div>
   <div class="dispatch"><div class="graph">
    <div class="map-frame"><div class="map-zone">
     <div class="canvas">${draw()}</div></div>
     <div class="map-buttons"><button data-zoom="1" aria-label="放大">＋</button><button data-zoom="-1" aria-label="缩小">−</button><button data-zoom="0" aria-label="全图">${Eden.icon('locate')}</button></div>
    </div>
    <div class="map-dock">
      <div class="seek"><button class="play" aria-label="加速演示" title="加速演示"></button>
      <input type="range" min="0" max="1439" aria-label="预览运行时刻">
      <button class="live">回到站钟</button></div>
      <div class="mapnote">按运行图推算　/　示意线路不按比例绘制。点站名查换乘，点列车看经停。</div>
    </div></div>
    <aside class="runs"><div class="run-head"><b>在途列车</b><span></span></div><div class="runlist" role="region" aria-label="列车动态" tabindex="0"></div><div class="inspect"></div></aside></div>
    <div class="map-foot"><a href="/eden-archive/gov/#3/rail">环线铁路与地区供电　↗</a><a href="/eden-archive/gov/library/#book/pass">朱庇特山系中段勘路记录　↗</a></div>
    </section>`;
   const q=s=>main.querySelector(s),canvas=q('.canvas'),zone=q('.map-zone'),range=q('input[type=range]'),rows=q('.runlist'),layer=q('.vehicles'),play=q('.play');
   function toggle(v){speed=v;play.textContent=v?'Ⅱ':'▶';play.setAttribute('aria-label',v?'暂停演示':'加速演示');play.title=v?'暂停演示':'加速演示'}
   toggle(false);
   function paint(force=false){
     const t=sim??now();
     const data=active(t).filter(x=>!filter||x.s.line===filter);
     const key=x=>x.s.no+'@'+x.origin;
     const sel=data.find(x=>key(x)===runKey);
     const upcoming=filter&&data.length<4?departures(filter,t):[];
     const stamp=day(t)+'|'+upcoming[0]?.at+'|'+data.map(x=>key(x)+x.i+x.stopped).join('-');
     const clock=q('.map-time');
     const label=`<span>${sim===null?'站钟 · 时刻表推算':speed?'运行预览 · 360 倍速':'运行预览'}　${date(day(t)).replace(/ /g,'')}</span><b>${hm(t)}</b>`;
     if(clock.innerHTML!==label)clock.innerHTML=label;
     range.value=Math.floor(t-day(t)*DAY);range.setAttribute('aria-valuetext',hm(t));
     if(prev!==stamp||force){
       const old=rows.scrollTop;
       const focused=rows.contains(document.activeElement)?document.activeElement.dataset:null;
       q('.run-head span').textContent=data.length+' 列';
       const onLine=data.map(({s,origin,b,stopped,a,at})=>`<button data-run="${s.no}@${origin}" style="--track:${route[s.line].color}" aria-pressed="${s.no+'@'+origin===runKey}">
         <strong>${s.no}<small>${date(origin).replace(/ /g,'').replace('月','.').replace('日','')} 发</small></strong><span>${name(s.first)} → ${name(s.last)}<small>${stopped?'停靠 · '+name(a.id):name(a.id)+' → '+name(b.id)}</small></span><em>${hm(at)}<small>${day(at)!==day(t)?Rail.clockLabel(at,day(t)):'下站'}到</small></em></button>`).join('')||'<p>此刻暂无列车在途</p>';
       rows.innerHTML=onLine+upcomingRows(upcoming,t);
       q('.inspect').innerHTML=sel?`<button data-train="${sel.s.no}/${sel.origin}">${sel.s.no}　${date(sel.origin)}始发　查看经停 ↗</button>`:'';
       rows.scrollTop=old;
       if(focused?.run||focused?.train){
         const el=rows.querySelector(focused.run?`[data-run="${focused.run}"]`:`[data-train="${focused.train}"]`);
         (el||rows).focus({preventScroll:true});
       }
       layer.innerHTML=data.map(x=>`<g data-run="${key(x)}" class="unit ${x===sel?'picked':''}" style="--track:${route[x.s.line].color}"><title>${x.s.no}　${name(x.a.id)} → ${name(x.b.id)}</title><circle r="15" fill="transparent"/><circle r="8" fill="var(--track)" stroke="#10151b" stroke-width="3"/><circle r="3.2" fill="white"/>${x===sel?`<circle r="17" fill="none" stroke="white" stroke-width="2"/><rect x="-30" y="-46" width="60" height="24" fill="#fff"/><text y="-28" text-anchor="middle" font-size="16" font-weight="bold">${x.s.no}</text>`:''}</g>`).join('');
       prev=stamp;
     }
     data.forEach((x,i)=>{
       const [px,py]=position(link(x.a.id,x.b.id,x.s.line),x.ratio);
       layer.children[i].setAttribute('transform','translate('+px.toFixed(2)+' '+py.toFixed(2)+')');
     });
     if(sel&&layer.nextElementSibling)layer.parentElement.appendChild(layer);
     else if(!sel&&layer.nextElementSibling===null)layer.parentElement.insertBefore(layer,q('.station'));
   }
   function update(){
      const tick=performance.now();
      if(speed&&!document.hidden)sim+=Math.min(250,tick-stamp)*.006;
      stamp=tick;
      if(!document.hidden&&tick-lastUpdate>(speed?70:1800)){paint();lastUpdate=tick}
      frame=requestAnimationFrame(update);
   }
   function resize(step=0,recenter=false){
     const w=zone.clientWidth,h=zone.clientHeight,oldW=canvas.offsetWidth||w,oldH=canvas.offsetHeight||h;
     const centerX=recenter ? .5:(zone.scrollLeft+w/2)/oldW,centerY=recenter ? .5:(zone.scrollTop+h/2)/oldH;
     zoom=step?Math.max(1,Math.min(3,zoom+step*.5)):1;
     canvas.style.width=w*zoom+'px';canvas.style.height=h*zoom+'px';
     zone.scrollLeft=centerX*w*zoom-w/2;zone.scrollTop=centerY*h*zoom-h/2;
     zone.classList.toggle('magnified',zoom>1);
     q('[data-zoom="1"]').disabled=zoom>=3;q('[data-zoom="-1"]').disabled=zoom<=1;
   }
   function choose(key){
     runKey=key===runKey?'':key;paint(true);
     const b=rows.querySelector('[aria-pressed=true]');
     if(b){
       const row=b.getBoundingClientRect(),list=rows.getBoundingClientRect();
       if(row.top<list.top)rows.scrollTop+=row.top-list.top;
       else if(row.bottom>list.bottom)rows.scrollTop+=row.bottom-list.bottom;
       const marker=layer.querySelector('.picked').getBoundingClientRect(),area=zone.getBoundingClientRect();
       if(zoom>1){zone.scrollLeft+=(marker.x+marker.width/2)-(area.x+area.width/2);zone.scrollTop+=(marker.y+marker.height/2)-(area.y+area.height/2)}
     }
   }
   q('.mapping').onclick=e=>{
     if(drag?.moved){drag=null;e.preventDefault();return}
     if(e.target.closest('[data-train]')&&speed){toggle(false);paint()}
     const target=e.target.closest('[data-route],[data-run],[data-zoom]');if(!target)return;
     if(target.hasAttribute('data-route')){
       window.edsPanel?.(q('.dispatch'),target);
       filter=target.dataset.route;runKey='';
       main.querySelectorAll('[data-route]').forEach(n=>n.setAttribute('aria-pressed',n===target));
       main.querySelectorAll('[data-line]').forEach(n=>n.style.opacity=!filter||filter===n.dataset.line?1:.14);
       rows.scrollTop=0;paint(true);
     }else if(target.dataset.run)choose(target.dataset.run);
     else resize(+target.dataset.zoom,target.dataset.zoom==='0');
   };
   zone.onpointerdown=e=>{
     drag=null;
     if(e.button||e.pointerType==='touch'||zoom===1||e.target.closest('button'))return;
     drag={x:e.clientX,y:e.clientY,left:zone.scrollLeft,top:zone.scrollTop};
   };
   zone.onpointermove=e=>{
     if(!drag||!(e.buttons&1))return;
     const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
     if(Math.abs(dx)+Math.abs(dy)>4){zone.setPointerCapture(e.pointerId);drag.moved=true;zone.scrollLeft=drag.left+dx;zone.scrollTop=drag.top+dy}
   };
   zone.onpointerup=()=>{setTimeout(()=>drag=null,0)};
   range.oninput=()=>{toggle(false);sim=day(sim??now())*DAY+Number(range.value);paint()};
   play.onclick=()=>{sim??=now();toggle(!speed);paint()};
   q('.live').onclick=()=>{sim=null;toggle(false);paint(true)};
   const reposition=()=>resize(0,true);
   window.addEventListener('resize',reposition);reposition();paint(true);
   if(runKey){const k=runKey;runKey='';choose(k)}
   update();
   return ()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',reposition)};
 }
 return {draw,legend,page};
})();
