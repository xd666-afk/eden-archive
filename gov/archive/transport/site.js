(()=> {
 'use strict';
 const {header,tab,change,icon,image,pad,esc}=Eden;
 const {ids,places,name,code,now,DAY,day,hm,date,clockLabel,duration,stopCount,route,trains,train,board,trips,fare,money,connect,storage,save}=Rail;
 const $=(q,p=document)=>p.querySelector(q),main=$('main'),panel=$('#panel'),toast=$('.flash');
 const nav=[['home','出行查询'],['map','运行图'],['stations','车站'],['fleet','列车'],['wallet','票夹']];
 const markPath='M9 2h16l-2 4H12l-2 4h11l-2 4H8l-2 4h17l-2 4H0L4 14H1l2-4h3Z';
 const mark='<svg class="settle" viewBox="0 0 26 24" role="img" aria-label="金额" fill="currentColor"><path d="'+markPath+'"/></svg>';
 const quote=n=>mark+money(n);
 const atHome=n=>ids.indexOf(n)<6;
 const link=(url,text)=>`<a href="${url}">${text} ${icon('go')}</a>`;
 const key=(s,d)=>s.no+'/'+d;
 let clear=()=>{},alertTimer,pageName='';
 header('transport',nav);
 function flash(msg){
   clearTimeout(alertTimer);toast.textContent=msg;toast.hidden=false;
   alertTimer=setTimeout(()=>toast.hidden=true,3200);
 }
 function show(title,html,theme=''){
   panel.className=theme;
   panel.innerHTML=`<div class="panel-head"><span id="panel-title">${title}</span><button data-close aria-label="关闭">${icon('close')}</button></div><div class="panel-body">${html}</div>`;
   panel.setAttribute('aria-labelledby','panel-title');
   if(!panel.open)panel.showModal();
   panel.scrollTop=0;
   $('button[data-close]',panel).focus({preventScroll:true});
 }
 panel.addEventListener('click',e=>{
    if(e.target===panel){
       const r=panel.getBoundingClientRect();
       if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
    }
    if(e.target.closest('[data-close],a'))panel.close();
 });
 const cityOptions=id=>[ids.slice(0,6),ids.slice(6)].map((group,i)=>`<optgroup label="${i?'沿线站点':'六城客站'}">${group.map(k=>`<option value="${k}" ${k===id?'selected':''}>${name(k)}</option>`).join('')}</optgroup>`).join('');
 const field=(label,k,opts)=>`<label class="choice"><span>${label}</span><select name="${k}">${opts}</select>${icon('down')}</label>`;
 function query(from,to,d){
   const today=day(now());
   const dates=Array.from({length:7},(_,i)=>`<option value="${today+i}" ${today+i===d?'selected':''}>${date(today+i)}${[' · 今日',' · 明日'][i]||''}</option>`).join('');
   return `<form class="finder" aria-label="出行查询">
     ${field('出发站','from',cityOptions(from))}
     <button class="swap" type="button" aria-label="对调两站" title="对调两站"><svg aria-hidden="true" viewBox="0 0 28 28" width="27" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 10h21l-6-6M25 18H4l6 6"/></svg></button>
     ${field('到达站','to',cityOptions(to))}
     ${field('乘车日期','when',dates)}
     <button type="submit" class="button">查询车次 ${icon('arrow')}</button>
   </form>`;
 }
 function wire(){
   const f=$('.finder');if(!f)return;
   const {from,to,when}=f.elements;
   $('button.swap',f).onclick=()=>{
      [from.value,to.value]=[to.value,from.value];to.setCustomValidity('');
      if(!Eden.prefersStill.matches)$('.swap svg',f).animate([{transform:'rotate(0)'},{transform:'rotate(180deg)'}],{duration:380,easing:'ease-out'});
   };
   f.onchange=()=>to.setCustomValidity('');
   f.onsubmit=e=>{
     e.preventDefault();
     if(from.value===to.value){to.setCustomValidity('请选择不同的到达站。');to.reportValidity();return}
     const path='#journey/'+[from.value,to.value,when.value].join('/');
     if(location.hash===path)render();else location.hash=path;
   }
 }
 const badge=s=>`<b style="--track:${route[s.line].color}" class="badge">${s.no}</b>`;
 const arrows=()=>`<span class="mini-arrow">${icon('arrow')}</span>`;
 function boardPanel(id,compact=false){
   return `<section class="times">
    <div class="spread"><h2>${compact?'车站时刻':'到发时刻'}</h2>
     ${compact?`<label class="pick"><select aria-label="查看车站" name="board">${cityOptions(id)}</select>${icon('down')}</label>`:'<span class="board-date">'+date(day(now()))+'</span>'}
    </div>
    <div class="boardsel">
     <div class="switch"><button data-dir="depart" aria-pressed="true">出发</button><button data-dir="arrive" aria-pressed="false">到达</button></div>
     ${compact?`<a class="station-link" href="#stations/${id}">全部时刻 ${icon('go')}</a>`:`<div class="switch"><button data-offset="0" aria-pressed="true">今天</button><button data-offset="1" aria-pressed="false">明天</button></div>`}
    </div>
    <div class="rows"></div>
   </section>`;
 }
 function setupBoard(id,compact=false){
   const section=$('.times'),list=$('.rows',section);
   let arr=false,plus=0,last;
   function repaint(force){
     const t=now(),d=day(t)+plus;
     if(!force&&Math.floor(t)===last)return;
     last=Math.floor(t);
     let data=board(id,d,arr);
     if(compact){
       data=data.filter(p=>p.at>=last);
       if(data.length<5)data.push(...board(id,d+1,arr));
       data=data.slice(0,5);
       $('.station-link',section).href='#stations/'+id;
     }else $('.board-date',section).textContent=date(d);
     const next=data.findIndex(x=>x.at>=last);
     list.innerHTML=`<div class="row header"><span>${arr?'到达':'发车'}</span><span>车次</span><span>${arr?'始发站':'终到站'}</span><span>站台</span><span>状态</span><i></i></div>`+
     data.map(({s,stop,at,origin},i)=>{
       const isPast=at<last,min=at-last,term=arr?s.first:s.last;
       const status=isPast?(arr?'已到':'已发'):day(at)>d?'明日':plus?'计划':min<=15?(arr?'即将到站':'检票中'):next===i?'下一班':'计划';
       return `<button class="row ${isPast?'past':''}" data-train="${key(s,origin)}" title="查阅 ${s.no} 沿线各站时刻"><time>${hm(at)}</time>${badge(s)}<strong>${name(term)}</strong><span>${pad(stop.platform)}</span><small class="${next===i?'next':''}">${status}</small>${icon('go')}</button>`;
     }).join('');
   }
   section.onclick=e=>{
     const b=e.target.closest('button[aria-pressed]');if(!b)return;
     window.edsPanel?.(list,b);
     b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
     if(b.dataset.dir)arr=b.dataset.dir==='arrive';else plus=+b.dataset.offset;
     repaint(true);
   };
   if(compact)$('[name=board]',section).onchange=e=>{id=e.target.value;repaint(true)};
   repaint(true);
   return ()=>repaint(false);
 }
 function home(){
   const photos=[
    ['/eden-archive/gov/archive/transport/rail-dawn.webp','登陆城 · 东行站台','牵引列车的蒸汽机车进入晨光中的站棚','#stations/landing'],
    ['/eden-archive/gov/archive/transport/coach.webp','南麓线 · 绿漆客车','绿漆长途客车内的绒草座椅与铜制行李架','#fleet/coach'],
    ['/eden-archive/gov/archive/transport/east.webp','东门镇 · 试验段','东门镇河湾旁的电力牵引试验段','#stations/east'],
    [image(79),'西港 · 站前广场','西港北端的站前街区','#stations/west']
   ];
   main.innerHTML=`<section class="mast wrap">
     <div class="panorama">${photos.map(([url,,desc],i)=>`<img src="${url}" alt="${desc}" class="${i?'':'on'}" ${i?'loading="lazy"':'fetchpriority="high"'}>`).join('')}</div>
     <div class="hero-text"><div class="eyebrow">NORTHLAND　 /　 RAIL</div><h1>环山铁路</h1>
     <div class="clock"><b></b><span><strong></strong>伊顿时间</span></div></div>
     <div class="filmbar"><a id="caption"></a><div class="filmctl"><button aria-label="上一张" data-move="-1">${icon('back')}</button><b></b><button data-move="1" aria-label="下一张">${icon('arrow')}</button></div></div>
     ${query('plain','landing',day(now()))}
    </section>
    <div class="wrap home-info">
    ${boardPanel('landing',true)}
    <section class="preview"><div class="spread"><h2>环线运行图</h2>${link('#map','查看运行')}</div>
    <a class="minimap" href="#map" aria-label="打开全网运行图">${RailMap.draw(true)}</a>
    <div class="legend">${RailMap.legend()}</div></section>
    </div>
    <div class="wrap layers">
     <a href="#stations"><i>${icon('locate')}</i><div><small>STATIONS</small><h3>客站与换乘</h3></div>${icon('go')}</a>
     <a href="#fleet"><i>${Eden.symbol('transport')}</i><div><small>ROLLING STOCK</small><h3>机车与车厢</h3></div>${icon('go')}</a>
     <a href="/eden-archive/gov/library/#book/tracks"><i>${icon('library')}</i><div><small>EDEN LIBRARY</small><h3>《铁轨两端》</h3></div>${icon('go')}</a>
    </div>`;
   let active=0,prev;
   function photo(i){
     active=(i+photos.length)%photos.length;
     $('.filmctl b').innerHTML=pad(active+1)+' <span>/　'+pad(photos.length)+'</span>';
     $('#caption').href=photos[active][3];$('#caption').innerHTML=photos[active][1]+' '+icon('go');
     main.querySelectorAll('.panorama img').forEach((n,j)=>{n.classList.toggle('on',j===active);n.setAttribute('aria-hidden',active!==j)});
   }
   photo(0);$('.filmctl').onclick=e=>{const b=e.target.closest('button');if(b)photo(active+Number(b.dataset.move))};
   const updateBoard=setupBoard('landing',true);
   function tick(){
     const t=now(),v=Math.floor(t*60);
     if(prev===v||document.hidden)return;
     if(prev!==undefined&&day(prev/60)!==day(t)){
        const f=$('.finder');f.outerHTML=query(f.elements.from.value,f.elements.to.value,day(t));wire();
     }
     prev=v;
     $('.clock b').innerHTML=hm(t)+'<small> '+pad(v%60)+'</small>';
     $('.clock strong').textContent=date(day(t),true);
     updateBoard();
   }
   tick();const timer=setInterval(tick,500);clear=()=>clearInterval(timer);
 }
 const stationName=id=>name(id).endsWith('站')?name(id):name(id)+'站';
 const arrivalKey=(id,no,origin)=>'#stations/'+id+'/'+no+'/'+origin;
 function arrivalRows(modes,rt){
    return modes.map(v=>{
         const r=connect(v,rt);
         const times=r.step?hm(r.times[0])+' 至 '+hm(r.times.at(-1))+'　发车间隔 '+duration(r.step):r.times.map(hm).join('　');
         return `<article><div class="spread"><strong>${r.mode}　·　${r.gate}</strong><b>${r.next===null?'步行 '+duration(r.walk):(day(r.next)>day(rt)?'次日 ':'')+hm(r.next)+' 发'}</b></div>
          <p>前往${r.dest}</p>${times?`<small>步行约 ${duration(r.walk)}　/　${times}</small>`:''}</article>`;
       }).join('');
 }
 function stations(id,no,origin){
    if(!ids.includes(id))id='landing';
    const [title,abbr,place,plate,note,...modes]=places[id];
    const services=Object.entries(route).filter(([,r])=>r.path.includes(id));
    const t=now(),d=day(t);
    const options=[...board(id,d,true),...board(id,d+1,true)].filter(x=>x.at>=Math.floor(t));
    const selected=Number.isInteger(origin)&&Math.abs(origin)<=36500?train(no):null;
    const point=selected?.stops.find((p,i)=>i>0&&p.id===id);
    if(point&&!options.some(x=>x.s===selected&&x.origin===origin)){
       options.push({s:selected,at:point.arr+origin*DAY,origin});
       options.sort((a,b)=>a.at-b.at);
    }
    const opt=options.map(({s,at,origin:base})=>{
       const when=day(at)===d?'今日':day(at)===d+1?'明日':date(day(at)).replaceAll(' ','');
       return `<option value="${at}" ${s===selected&&base===origin?'selected':''}>${when} ${hm(at)}　${s.no} 次到达</option>`;
    }).join('');
    const other=id==='landing'?'plain':'landing';
    main.innerHTML=`<section class="sub wrap stations"><div class="subhead"><div><div class="eyebrow">STATIONS　/　02</div><h1>客站与换乘</h1></div>${link('#map','线路图')}</div>
    <nav class="place-index" aria-label="车站目录">
     ${[ids.slice(0,6),ids.slice(6)].map((group,i)=>`<div><b>${i?'沿线':'六城'}</b>${group.map(k=>`<a href="#stations/${k}" ${id===k?'aria-current="true"':''}>${name(k)}</a>`).join('')}</div>`).join('')}
    </nav>
    <div class="station-layout">
     <article class="station-info">
      <div class="portrait"><img src="${['east','water','shed'].includes(id)?'/eden-archive/gov/archive/transport/'+id+'.webp':image(plate)}" alt="${title}一带"><div><div class="code">${abbr}　/　${place}</div><h2>${stationName(id)}</h2></div></div>
      <div class="legend">${services.map(([,r])=>`<span style="--track:${r.color}"><i></i>${r.name}</span>`).join('')}</div>
      <p>${note}</p>
      <div class="tools"><a class="button" href="#journey/${id}/${other}/${d}">从本站出发 ${icon('arrow')}</a>${link('/eden-archive/gov/post/#offices/'+id,'本站邮局')}${atHome(id)?link('/eden-archive/gov/#1/'+id,'行星定位')+link('/eden-archive/gov/#3/'+id,'城市档案'):''}</div>
      <div class="transfer"><h2>到站换乘</h2>
       <label class="pick"><select aria-label="选择到站时刻"><option value="now">按当前站钟</option>${opt}</select>${icon('down')}</label>
      </div><div class="onward"></div><p class="note">接续时刻已计入从站台到候车处的步行时间。${['harbor','grain'].includes(id)?'水路班次按常水位列出，开航以码头挂牌为准。':''}</p>
      ${id==='landing'?'<figure class="stop-photo"><img loading="lazy" src="/eden-archive/gov/archive/transport/bus.webp" alt="橙色腰线的 02 路蒸汽公共汽车停在广场廊棚下"><figcaption>广场西棚　/　02 路蒸汽公共汽车</figcaption></figure>':''}
     </article>
      ${boardPanel(id)}
    </div>
    </section>`;
    const drop=$('.transfer select');
    let last;
    function next(force=false){
       const rt=drop.value==='now'?now():+drop.value;
       if(!force&&last===Math.floor(rt))return;
       last=Math.floor(rt);
       $('.onward').innerHTML=arrivalRows(modes,rt);
    }
    drop.onchange=()=>next(true);next();
    const updateBoard=setupBoard(id),timer=setInterval(()=>{
       if(day(now())!==d){render();return}
       next();updateBoard();
    },10000);clear=()=>clearInterval(timer);
 }
 function details(no,origin){
   const s=train(no);if(!s||!Number.isInteger(origin))return;
   const r=route[s.line],base=DAY*origin;
   const stops=s.stops.map((p,i)=>{
     const status=i===0?'始发':i===s.stops.length-1?'终到':duration(p.dep-p.arr);
     return `<a href="${i?arrivalKey(p.id,s.no,origin):'#stations/'+p.id}" class="stop"><span>${name(p.id)}<small>${p.platform} 站台</small></span>
     <span>${i?hm(p.arr):'—'}</span><span>${i===s.stops.length-1?'—':hm(p.dep)}</span>
     <span>${status}</span><span>${date(day(base+p.arr))}${day(p.dep)!==day(p.arr)?' / 次日开':''}<small>第 ${pad(i+1)} 站</small></span></a>`;
   }).join('');
   show(s.no+'　/　全程经停',`<div class="trip-heading">${badge(s)}<span>${r.name}　·　${date(origin,true)} 始发</span></div>
      <h2>${name(s.first)} ${arrows()} ${name(s.last)}</h2>
      <p class="note">全程 ${s.stops.length} 站　/　${duration(s.end-s.start)}　/　${s.berth?'座席、卧铺':'座席'}</p>
      <div class="stop head"><span>车站</span><span>到达</span><span>开出</span><span>停留</span><span>日期</span></div>
      ${stops}<div class="tools"><a class="button" href="#map/${key(s,origin)}" data-map="${key(s,origin)}">运行图 ${icon('go')}</a>${link('#fleet/'+s.vehicle,Stock.list[s.vehicle][1])}</div>`);
 }
 const dayMark=(x,d)=>day(x)===d?'':`<small>${clockLabel(x,d)}</small>`;
 function journey(from,to,chosen){
   const today=day(now()),d=Number.isInteger(chosen)&&chosen>=today&&chosen<today+7?chosen:today;
   if(!ids.includes(from)||!ids.includes(to)||from===to){from='plain';to='landing'}
   const all=trips(from,to,d);
   main.innerHTML=`<section class="sub wrap search">
    <a class="backline" href="#home">${icon('back')} 出行查询</a>
    ${query(from,to,d)}
    <div class="result-head"><div><div class="eyebrow">${date(d,true)}</div><h1>${name(from)} ${arrows()} ${name(to)}</h1></div>
    <div class="switch sorts" aria-label="排序"><button data-sort="dep" aria-pressed="true">发车最早</button><button data-sort="arr" aria-pressed="false">到达最早</button><button data-sort="fare" aria-pressed="false">票价最低</button></div></div>
    <div class="spread stats"><span></span><div class="tools">
    ${d>today?`<a href="#journey/${from}/${to}/${d-1}">前一日</a>`:''}
    ${d<today+6?`<a href="#journey/${from}/${to}/${d+1}">后一日</a>`:''}</div></div>
    <div class="options"></div><p class="note">票价包含全程各段。换乘间隔不低于 00:30。电子副联由乘车站核验，席位以站台验印为准。</p>
    <div class="map-foot">${link('#stations/'+from,'出发站指引')+link('#stations/'+to,'到站换乘')}</div>
   </section>`;
   let sortBy='dep',last;
   const get=(o,k)=>k==='fare'?fare(o):o[k];
   function paint(force=false){
     const t=Math.floor(now());if(t===last&&!force)return;
     last=t;
     const data=all.filter(o=>o.dep>=t).sort((a,b)=>get(a,sortBy)-get(b,sortBy));
     $('.stats>span').textContent=data.length+' 个行程　/　'+data.filter(o=>o.legs.length===1).length+' 班直达';
     $('.options').innerHTML=data.map(o=>{
       const [a,b]=o.legs;
       return `<article class="journey">
        <div class="trip-id">${o.legs.map(l=>`<button title="沿途时刻" data-train="${l.no}/${l.origin}">${badge(train(l.no))}${icon('go')}</button>`).join('')}<small>共 ${stopCount(o)} 站</small></div>
        <div class="trip-summary"><div><strong>${hm(o.dep)}</strong><small>${name(from)} · ${a.platform} 站台</small></div>
        <div class="way"><span>历时 ${duration(o.arr-o.dep)}</span><i></i><small>${b?name(a.to)+'换乘 · '+duration(b.dep-a.arr):'直达'}</small></div>
        <div><strong>${hm(o.arr)}${dayMark(o.arr,d)}</strong><small>${name(to)}</small></div></div>
        <div class="prices"><b>${quote(fare(o))}</b><small>${o.berth?(b?'含卧铺 ':'卧铺 ')+quote(fare(o,true)):'座席'}</small></div>
        <button class="button ghost" data-book="${all.indexOf(o)}">查看车票 ${icon('arrow')}</button>
       </article>`;
     }).join('')||`<div class="notice"><p>当天班次均已开出。</p><a class="button" href="#journey/${from}/${to}/${d+1}">查看明日班次 ${icon('arrow')}</a></div>`;
   }
   $('.sorts').onclick=e=>{
     const b=e.target.closest('[data-sort]');if(!b)return;
     window.edsPanel?.($('.options'),b);
     sortBy=b.dataset.sort;$('.sorts').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));paint(true);
   };
   $('.options').onclick=e=>{
     const b=e.target.closest('[data-book]');if(b)ticket(all[+b.dataset.book]);
   };
   paint();const timer=setInterval(()=>paint(),10000);clear=()=>clearInterval(timer);
 }
 const remember=(o,sleep)=>({from:o.from,to:o.to,d:day(o.dep),runs:o.legs.map(l=>l.no).join('.'),sleep});
 function serial(o,sleep){
   let crc=173;
   for(const c of JSON.stringify(remember(o,sleep)))crc=(Math.imul(crc^c.charCodeAt(0),16777619)>>>0);
   return code(o.from)+code(o.to)+'-'+crc.toString(16).toUpperCase().padStart(8,'0');
 }
 function readWallet(){
   const raw=storage('wallet',[]);if(!Array.isArray(raw))return [];
   return raw.flatMap(r=>{
     if(!r||!Number.isInteger(r.d)||Math.abs(r.d)>36500||typeof r.sleep!=='boolean')return [];
     const o=trips(r.from,r.to,r.d).find(o=>o.legs.map(l=>l.no).join('.')===r.runs);
     return o&&(!r.sleep||o.berth)?[{o,sleep:r.sleep,id:serial(o,r.sleep)}]:[];
   });
 }
 const writeWallet=values=>save('wallet',values.map(({o,sleep})=>remember(o,sleep)));
 const seat=(l,sleep)=>sleep&&l.berth?'卧铺':'座席';
 const label=(o,sleep)=>sleep?(o.legs.every(l=>l.berth)?'卧铺':'卧铺与座席'):'座席';
 const tight=t=>date(day(t)).replaceAll(' ','')+'　'+hm(t);
 function ticketSVG(o,sleep,id){
   const rows=o.legs.map((l,i)=>{
     const y=235+i*126;
     return `<g transform="translate(0,${y})"><text x="44" font-size="33" font-weight="700">${l.no}</text>
       <text x="176" font-size="25">${name(l.from)}　→　${name(l.to)}</text>
       <text x="850" text-anchor="end" font-size="23">${l.platform} 站台　·　${seat(l,sleep)}</text>
       <text x="176" y="38" font-size="23">${tight(l.dep)} 开　/　${tight(l.arr)} 到</text>
       ${i?'' :o.legs.length>1?`<text x="44" y="80" fill="#99411b" font-size="20">${stationName(l.to)}换乘　·　间隔 ${duration(o.legs[i+1].dep-l.arr)}</text>`:''}
     </g>`;
   }).join('');
   const y=330+126*(o.legs.length-1);
   const xml=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 ${y+106}" width="900" height="${y+106}">
    <rect width="900" height="100%" fill="#f6f0de"/><path d="M0 0H900V78H0Z" fill="#ff702c"/>
    <g fill="#18262a" font-family="Microsoft YaHei,Noto Sans SC,sans-serif">
    <path d="M52 21h13L51 57H38z M75 21h13L74 57H61z M98 21h13L97 57H84z"/>
    <text x="132" y="49" font-weight="700" font-size="26">环山铁路　/　电子乘车副联</text><text x="850" y="48" text-anchor="end" font-family="monospace" font-size="24">${id}</text>
    <text x="44" y="151" font-weight="700" font-size="45">${name(o.from)}　→　${name(o.to)}</text>
    <text x="850" y="150" font-size="21" text-anchor="end">${date(day(o.dep),true)}</text>
    <path d="M44 184H856M44 ${y-20}H856" stroke="#425663" stroke-width="2" stroke-dasharray="9 8"/>${rows}
    <text x="44" y="${y+30}" font-size="24">全程 ${stopCount(o)} 站　/　历时 ${duration(o.arr-o.dep)}</text>
    <path d="${markPath}" transform="translate(${815-money(fare(o,sleep)).length*19} ${y+7})"/><text x="850" y="${y+30}" text-anchor="end" font-family="monospace" font-weight="700" font-size="31">${money(fare(o,sleep))}</text>
    <text x="44" y="${y+76}" font-size="18">伊顿时间　/　乘车站验印后有效　·　请在开车前到站办理</text>
    </g></svg>`;
   const url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml;charset=utf-8'}));
   const a=document.createElement('a');a.href=url;a.download='环山铁路-'+id+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),3500);
 }
 function ticket(o,sleep=false,owned=false){
   if(!o)return;
   const lastLeg=o.legs.at(-1);
   const id=serial(o,sleep),exists=readWallet().some(a=>a.id===id);
   const expired=o.dep<Math.floor(now());
   const coupons=o.legs.map((l,i)=>`${i?`<div class="change-train">${name(l.from)}换乘　/　间隔 ${duration(l.dep-o.legs[i-1].arr)}</div>`:''}
     <div class="coupon"><div class="spread"><b>${l.no}</b><span>${name(l.from)} → ${name(l.to)}</span><strong>${seat(l,sleep)}　·　${l.platform} 站台</strong></div>
     <div class="spread"><span>${tight(l.dep)} 开</span><span>${tight(l.arr)} 到</span></div></div>`).join('');
   show(owned?'我的车票':'车票详情',`<div class="paper">
      <div class="stub"><b>环山铁路　/　乘车副联</b><span>${id}</span></div>
      <div class="ticket-title"><div>${date(day(o.dep),true)}</div><h2>${name(o.from)} ${arrows()} ${name(o.to)}</h2></div>
      ${coupons}
      <div class="summary"><div class="spread"><span>共 ${stopCount(o)} 站 · 历时 ${duration(o.arr-o.dep)}</span><strong>${quote(fare(o,sleep))}</strong></div><small>伊顿时间　/　乘车站验印后有效</small></div>
    </div>
    ${!owned&&o.berth?`<div class="seat-class switch"><button data-seat="seat" aria-pressed="${!sleep}">座席　${quote(fare(o))}</button><button data-seat="bed" aria-pressed="${sleep}">${label(o,true)}　${quote(fare(o,true))}</button></div>`:''}
    <p class="note">${expired?'本次列车已开出。':'请在开车前到站验印并办理席位。'}票夹仅保存在本机当前浏览器内。</p>
    <details class="ticket-onward">
     <summary>到站接驳 <span>${name(o.to)}　·　${hm(o.arr)} 到</span>${icon('down')}</summary>
     <div class="onward">${arrivalRows(places[o.to].slice(5),o.arr)}</div>
     <div class="arrival-foot"><span>已计入出站步行时间</span>
     <a class="arrival-link" href="${arrivalKey(o.to,lastLeg.no,lastLeg.origin)}">${stationName(o.to)}指引 ${icon('go')}</a></div>
    </details>
    <div class="tools ticket-ops">
      ${owned?'<button class="remove">移出票夹</button>':exists?'<a class="button" href="#wallet">已存入票夹　↗</a>':expired?'':'<button class="button keep">存入票夹 '+icon('mark')+'</button>'}
      <button class="export">下载副联</button><button class="print">打印</button>
    </div><div class="confirm" hidden><p>确定移除本张副联吗？</p><button class="button ghost cancel">保留</button><button class="button erase">确认移除</button></div>`,'ticket-window');
   const q=s=>$(s,panel);
   q('.print').onclick=()=>print();q('.export').onclick=()=>ticketSVG(o,sleep,id);
   if(q('.seat-class'))q('.seat-class').onclick=e=>{
     const b=e.target.closest('button');if(b){
        const open=q('.ticket-onward').open;
        ticket(o,b.dataset.seat==='bed');
        q('.ticket-onward').open=open;
        q('[aria-pressed=true]').focus({preventScroll:true});
     }
   };
   if(q('.keep'))q('.keep').onclick=()=>{
     if(o.dep<Math.floor(now())){ticket(o,sleep);return}
     const values=readWallet();
     if(!values.some(x=>x.id===id)&&!writeWallet([{o,sleep},...values])){q('.note').textContent='本机存储暂不可用，请下载副联。';return}
     panel.close();location.hash='#wallet';flash('副联已存入票夹');
   };
   if(q('.remove')){
      q('.remove').onclick=()=>{q('.confirm').hidden=false;q('.ticket-ops').hidden=true;q('.cancel').focus()};
      q('.cancel').onclick=()=>{q('.confirm').hidden=true;q('.ticket-ops').hidden=false;q('.remove').focus()};
      q('.erase').onclick=()=>{
        if(!writeWallet(readWallet().filter(a=>a.id!==id))){q('.note').textContent='无法更改本机票夹。';return}
        panel.close();wallet();flash('副联已移除');
      };
   }
 }
 function wallet(){
    const values=readWallet().sort((a,b)=>a.o.dep-b.o.dep),t=Math.floor(now());
    main.innerHTML=`<section class="sub wrap wallet"><div class="subhead"><div><div class="eyebrow">TICKETS　/　04</div><h1>我的票夹</h1></div>${link('#home','出行查询')}</div>
    <div class="wallet-list">${values.map(({o,sleep,id})=>`<button data-pass="${id}" class="pass ${o.arr<t?'old':''}"><div class="stub"><b>${o.legs.map(l=>l.no).join(' / ')}</b><span>${id}</span></div>
     <div class="ticket-title"><div class="spread">${date(day(o.dep),true)}<span>${o.arr<t?'已到达':o.dep<t?'已发车':'待验印'}</span></div>
     <h2>${name(o.from)} ${arrows()} ${name(o.to)}</h2></div>
     <div class="summary spread"><b>${hm(o.dep)} 开　·　${label(o,sleep)}</b><span>查看副联　↗</span></div></button>`).join('')}</div>
    ${values.length?'':'<div class="notice"><p>票夹内暂无乘车副联</p><a class="button" href="#home">查询车次 '+icon('arrow')+'</a></div>'}
    <p class="note">乘车副联保存在本机当前浏览器内。可下载或打印，乘车前请携副联到站验印。</p></section>`;
    $('.wallet-list').onclick=e=>{
      const id=e.target.closest('button')?.dataset.pass,x=values.find(a=>a.id===id);if(x)ticket(x.o,x.sleep,true);
    };
 }
 function render(){
   const [key,a,b,c]=location.hash.slice(1).split('/');
   pageName=nav.some(([k])=>k===key)||key==='journey'?key:'home';
   if(panel.open)panel.close();
   change(()=>{
     clear();clear=()=>{};
     const section=pageName==='journey'?'home':pageName;
     tab(section);
     document.title=(pageName==='journey'?'查询结果':nav.find(([k])=>section===k)[1])+' | 伊顿公共交通网';
     switch(pageName){
      case 'map': clear=RailMap.page(a,Number(b));break;
      case 'stations': stations(a,b,Number(c));break;
      case 'fleet': Stock.show(a);break;
      case 'wallet':wallet();break;
      case 'journey':journey(a,b,Number(c));break;
      default:home();
     }
     wire();
   });
 }
 document.addEventListener('click',e=>{
   const button=e.target.closest('[data-train]');
   if(button){const [no,origin]=button.dataset.train.split('/');details(no,Number(origin))}
   const map=e.target.closest('[data-map],.stop[href],.arrival-link');
   if(map&&location.hash===map.hash){e.preventDefault();render()}
 });
 window.addEventListener('hashchange',render);
 window.addEventListener('storage',e=>{if(pageName==='wallet'&&e.key==='eden.rail.wallet'&&!panel.open)wallet()});
 render();
})();

