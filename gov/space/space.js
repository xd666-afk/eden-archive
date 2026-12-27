/* 伊顿太空探索总局 · 公开星表 */
(()=>{
  'use strict';
  const E=window.Eden,{icon,esc,pad}=E,main=document.querySelector('main');
  const nav=[['system','星系总览'],['objects','天体名录'],['ephemeris','星历对照'],['history','观测志'],['questions','研究课题']];
  E.header('space',nav);
  const all=window.NovaSol,inventory=Object.fromEntries(all.map(o=>[o.id,o]));
  const group=k=>all.filter(o=>o.kind===k),worlds=group('planet'),moons=group('moon');
  const records=window.NovaRecords,elements=window.NovaElements,questions=window.NovaQuestions;
  const kinds={star:'恒星',planet:'行星',moon:'天然卫星',belt:'小行星带'};
  const tags=['新太阳','内侧岩质区','宜居带','主带','巨行星区','外缘双行星'];
  const zone=o=>o.kind==='star'?0:o.kind==='belt'?3:o.kind==='moon'?zone(inventory[o.host.split(' ')[0]]):
    worlds.indexOf(o)<3?1:worlds.indexOf(o)<5?2:worlds.indexOf(o)<8?4:5;
  const hosts=o=>o.host?o.host.split(' ').map(k=>inventory[k]):[];
  const parent=o=>hosts(o).map(b=>b.name).join('与');
  const children=o=>moons.filter(m=>hosts(m).includes(o));
  const no=o=>o.kind==='star'?'NS':o.kind==='belt'?'MB':o.kind==='planet'?'P'+pad(worlds.indexOf(o)+1):'S'+pad(moons.indexOf(o)+1);
  const names=o=>o.kind==='planet'?'第'+[...'一二三四五六七八九十'][worlds.indexOf(o)]+'行星':o.kind==='moon'?parent(o)+(hosts(o).length>1?'的共有卫星':'的卫星'):o.kind==='star'?'中心恒星':'小天体分布区';
  const src=(o,small=false)=>'plates/'+o.id+(small?'-sm':'')+'.webp';
  const img=(o,small=false)=>`<img class="disc" width="320" height="200" src="${src(o,small)}" alt="${small?'':o.name+'着色示意图'}">`;
  const textLink=(url,title)=>`<a class="textlink" href="${url}">${title} ${icon('arrow')}</a>`;
  const button=(url,title)=>`<a class="button" href="${url}">${title} ${icon('arrow')}</a>`;
  const head=(title,code)=>`<div class="title"><div class="serial">${code}</div><h1>${title}</h1></div>`;
  const tabs=(key,active,items)=>`<nav class="subnav" aria-label="${nav.find(n=>n[0]===key)[1]}分类">${items.map(([k,t])=>`<a href="#${key}/${k}" ${active===k?'aria-current="page"':''}>${t}</a>`).join('')}</nav>`;
  const chips=ids=>ids.split(' ').filter(Boolean).map(id=>`<a class="chip" href="#body/${id}">${img(inventory[id],true)}${inventory[id].name}${icon('go')}</a>`).join('');
  const num=(v,d=4)=>typeof v==='number'?Number(v.toPrecision(d)).toLocaleString('en-US',{maximumFractionDigits:6}):v;
  const range=(v,scale=1,offset=0,d=4)=>[v].flat().map(x=>num(x*scale+offset,d)).join(' 至 ');
  // One 程 = 4,096 格. One 锭 per 量 is numerically equal to one g/cm³.
  const length=km=>num(km/3.072,5)+' 程';
  const mass=m=>{const [a,b]=(2*m).toExponential(3).split('e');return Number(a)+' × 10<sup>'+Number(b)+'</sup> 锭'};
  const period=o=>num(elements[o.id].period,6)+' 日';
  const distance=o=>o.kind==='moon'?length(elements[o.id].a):elements[o.id].a+' AU';
  const dataList=fields=>`<dl class="values">${fields.map(([label,v])=>`<div><dt>${label}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  function facts(o){
    const p=elements[o.id];
    if(o.kind==='belt')return [
      ['日心范围',distance(o)],['绕日周期',period(o)],['残存总质量',mass(p.m)],['典型偏心率',p.e],['典型轨道倾角',p.i+'°'],['共振空隙','2.61 / 2.80 AU']
    ];
    const star=o.kind==='star',moon=o.kind==='moon',gas=['aish','fasnet','blaire'].includes(o.id);
    const fields=star?[['光谱型','F8V'],['自转周期 · 赤道','14.8 日'],['活动周期估计','约 8.4 年'],['恒星年龄估计','约 22 亿年'],['金属丰度 [Fe/H]','+0.06 ± 0.04'],['宜居带估计','1.24 至 2.22 AU'],['伊顿所见视直径','0.461°']]:[
      [o.id==='stygia'?'距双星质心 · 半长轴':moon?'绕行半长轴':'绕日半长轴',distance(o)],
      [moon?'绕行周期':'绕日周期',period(o)],
      ['偏心率',num(p.e)],['轨道倾角',p.i+'°'],
      ['自转周期（相对群星）',p.spin==null?'未定':(o.id==='umbra'||o.id==='bregi'?'约 ':'')+num(p.spin,5)+' 日']
    ];
    if(gas){
      const [radius,flat]={aish:[39800,.17],fasnet:[74800,.062],blaire:[60700,.115]}[o.id];
      fields.push(['赤道半径',length(radius)],['扁率',num(flat)]);
    }
    if(p.tilt!=null)fields.push(['自转轴倾角',p.tilt+'°']);
    if(['keres','hema'].includes(o.id))fields.push(['两星平均间距',length(38000)],['互绕周期','2.99 日'],['互绕偏心率','小于 0.002'],['互绕倾角','11.5°']);
    if(o.id==='polo')fields.push(['朔望周期','32.4 日']);
    if(o.id==='eden')fields.push(['平太阳日','92,160 秒']);
    if(o.id==='interd')fields.push(['长轴',length(190)]);
    fields.push([star?'赤道半径':gas||['interd','bregi'].includes(o.id)?'等体积半径':'平均半径',length(p.r)],
      ['质量',mass(p.m)],['平均密度',num(p.d)+' 锭/量'],[gas?'参考云层重力':'表面重力',range(p.g,1/.75)+' 格/秒²']);
    if(p.v!=null)fields.push(['逃逸速度',range(p.v,1000/.75)+' 格/秒']);
    const name=star?'光球有效温度':gas?'云顶温度':({ignis:'背景温度',charred:'昼面温度',oceania:'海面温度',neomeris:'海面均温'}[o.id]||'表面温度');
    fields.push([name,range(p.t)+' 开'],['折合保障温标',range(p.t,1,-288)+' °E']);
    if(o.id==='charred')fields.push(['夜面温度','约 1,100 开']);
    if(o.id==='ignis')fields.push(['熔岩温度','1,400 至 1,650 开']);
    return fields;
  }
  const unitNote=`<p class="note">日与年按<a href="../measure/#standards/time">伊顿统一授时</a>计。AU 为天文单位，约合 4,870 万程。表中折算值经取整或保留有效数字，详情见<a href="../measure/#standards">计量标准</a>。</p>`;
  const plates=o=>`<figure class="plate ${o.id}"><span class="cross"></span>${img(o)}<figcaption><span>${no(o)}　/　${o.latin.toUpperCase()}</span><span>着色示意</span></figcaption></figure>`;
  const linkHome='../council/#office/space';
  let selected=inventory.fasnet,query='',filter='all',back='objects',before='',savedY=0,clock;
  function updateClock(){
    const now=EUT.now(),date=EUT.date(now),phase=EUT.phase(now/EUT.day);
    const name=['朔','蛾眉月','上弦','盈凸月','望','亏凸月','下弦','残月'][Math.round(phase*8)%8];
    const el=document.querySelector('.skydate');
    if(!el||el.dataset.minute===date.clock.slice(0,5))return;
    el.dataset.minute=date.clock.slice(0,5);
    el.innerHTML=`<span>伊顿纪元 ${date.label}</span><span>${date.clock.slice(0,5)} EUT</span><a href="../measure/#calendar">波洛　${name} ${icon('go')}</a>`;
  }
  function overview(){
    const items=all.filter(o=>o.kind!=='moon');
    main.innerHTML=`<section class="observatory">
      <div class="wrap vista">
       <div class="intro">
        <div class="serial">NOVA SOL　 /　 恒星系统</div>
        <h1>新太阳系</h1>
        <div class="census"><span><strong>01</strong> 恒星</span><span><strong>10</strong> 行星</span><span><strong>13</strong> 天然卫星</span></div>
        <div id="focus-copy" aria-live="polite"></div>
       </div>
       <div class="telescope"></div>
      </div>
      <div class="wrap rail-heading"><span>日心距离顺序</span><span>图示大小与间距不按比例</span></div>
      <div class="wrap"><div class="orbit-rail" role="group" aria-label="按日心距离选择天体">${items.map(o=>`<button data-body="${o.id}" aria-pressed="false" aria-label="${o.name}"><span>${no(o)}</span>${img(o,true)}<b>${o.kind==='belt'?'主带':o.name}</b></button>`).join('')}</div></div>
      <div class="wrap"><div class="skydate"></div></div>
    </section>
    <section class="wrap feature-notes">
      <div><div class="serial">01　/　观测志</div><h2>从初编星表到联合观测</h2><p>同一颗恒星在不同台站消失和重现的时刻，可以用来还原远方卫星的轮廓。沿着一组掩星记录，查阅伊顿的观测方法。</p>${textLink('#history','查阅观测志')}</div>
      <div><div class="serial">02　/　星历对照</div><h2>伊顿的两颗卫星</h2><p>波洛沿内侧轨道顺行，因特德在更远处逆行。对照两颗卫星的轨道与质量，了解它们对伊顿海潮的不同影响。</p>${textLink('#ephemeris','对照波洛与因特德')}</div>
      <div><div class="serial">03　/　总局职能</div><h2>伊顿太空探索总局</h2><p>汇编各地台站的天体测量、凌食计时和光谱记录，维护新太阳系天体名录，向公众发布星历和研究进展。</p>${textLink(linkHome,'议会机构名录')}</div>
    </section>`;
    const buttons=[...main.querySelectorAll('[data-body]')],sky=main.querySelector('.telescope');
    function show(o){
      selected=o;
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.body===o.id)));
      const sub=o.kind==='star'?'F8V　/　6,250 开':distance(o);
      main.querySelector('#focus-copy').innerHTML=`<h2>${o.name}<small>${names(o)}　/　${sub}</small></h2><p>${records[o.id][0]}</p><div class="actions">${button('#body/'+o.id,'查阅档案')}${textLink('#objects','全部天体')}</div>`;
      sky.innerHTML=plates(o);
    }
    show(selected);
    buttons.forEach(b=>b.onclick=()=>{
      if(b.dataset.body===selected.id)return;
      window.edsPanel?.(sky,b);
      show(inventory[b.dataset.body]);
    });
    updateClock();clock=setInterval(updateClock,1000);
  }
  const types=[['all','全部'],['star','恒星'],['planet','行星'],['moon','天然卫星'],['belt','小行星带']];
  function catalogue(type){
    filter=types.some(([k])=>k===type)?type:'all';
    main.innerHTML=`<section class="wrap content">
      <div class="bar">${head('天体名录','01　/　CATALOGUE')}
       <label class="search">${icon('search')}<input type="search" maxlength="80" placeholder="名称、母星或地貌" aria-label="检索天体" value="${esc(query)}"></label>
      </div>
      ${tabs('objects',filter,types)}
      <div class="summary"><span role="status"></span><span>按星表编次列出　 /　 图版为着色示意</span></div>
      <div class="objects"></div>
    </section>`;
    const input=main.querySelector('input');
    function list(){
      const rows=all.filter(o=>(filter==='all'||filter===o.kind)&&E.match([o.name,o.latin,kinds[o.kind],o.type,parent(o),names(o),tags[zone(o)],no(o),o.tags,records[o.id][0]].join(' '),query.normalize('NFKC')));
      main.querySelector('[role=status]').textContent=rows.length+' 项'+(rows.some(o=>o.kind==='belt')?'　含主带专条':'');
      main.querySelector('.objects').innerHTML=rows.map(o=>`<a class="object" href="#body/${o.id}"><span class="code">${no(o)}</span>${img(o,true)}<div><small>${o.latin}</small><h2>${o.name}</h2><p>${names(o)}</p></div>${icon('go')}</a>`).join('')||`<p class="empty">当前分类没有相符记录。 <button type="button">清空条件</button></p>`;
      const reset=main.querySelector('.empty button');
      if(reset)reset.onclick=()=>{query='';input.value='';if(filter==='all')list();else location.hash='objects/all'};
    }
    input.oninput=()=>{query=input.value;list()};
    list();
  }
  function region(o){
    if(o.kind!=='belt')return '';
    // Resonance marks use a linear AU axis. The fills indicate compositional regions only.
    return `<figure class="belt-section"><figcaption>主带共振空隙 <small>日心距离 / AU</small></figcaption>
      <div class="bands"><b>S / M</b><b>过渡带</b><b>C / D</b></div>
      <div class="gaps"><span>2.40</span><span>2.61</span><span>2.80</span><span>3.30</span></div>
      <p>两道低谷对应艾希 2∶1 和法斯内特 4∶1 共振。色带示主要光谱类型。</p></figure>`;
  }
  function profile(o){
    const [lead,description,history,limits]=records[o.id],question=questions.findIndex(q=>q[1].split(' ').includes(o.id));
    const related=o.kind==='moon'?[...hosts(o),...children(hosts(o)[0]).filter(m=>m!==o)]:children(o);
    if(o.id==='keres'||o.id==='hema')related.unshift(inventory[o.id==='keres'?'hema':'keres']);
    const at=all.indexOf(o),prev=all[at-1],next=all[at+1];
    const ref=related[0]||inventory[o.id==='eden'?'neomeris':'eden'];
    const other=o.id==='polo'?'interd':o.id==='interd'?'polo':ref.id;
    const parentLink=back==='system'?'星系总览':'天体名录';
    const note=o.kind==='moon'?'卫星公转周期以远方恒星为参照。轨道倾角以母星赤道为基准，斯蒂吉亚以双行星互绕轨道面为基准。':'行星绕日轨道以伊顿轨道面为基准。巨行星的半径取等体积半径，重力和温度在参考云层列报。';
    const special=['charred','pared','gaelus'].includes(o.id)?'半径、质量及内部结构采用目前的模型估值。':o.id==='umbra'?'密度对掩星测径误差敏感，该值仍在复核。':o.id==='interd'?'地表形状不规则，表面重力列出估算区间。':'';
    main.innerHTML=`<article class="wrap content profile">
      <a class="back" href="#${esc(back)}">${icon('back')} ${parentLink}</a>
      <div class="subject">
       <div><div class="serial">${no(o)}　 /　 ${names(o)}</div><h1>${o.name}</h1><div class="latin">${o.latin}　/　${o.type}</div><p>${lead}</p>
        <div class="actions">${o.kind==='belt'?textLink('#ephemeris/planet','行星轨道表'):textLink('#ephemeris/compare/'+o.id+'/'+other,'星历对照')}
        ${Object.hasOwn(window.NovaAngles,o.id)?textLink('#ephemeris/sky/'+o.id,'天象视径'):''}
        ${o.id==='eden'?textLink('../#1','行星探索'):o.id==='polo'?textLink('../measure/#calendar','月相历'):''}</div>
       </div>${plates(o)}
      </div>
      <div class="profile-grid"><div class="outline">
        <section><h2>${o.kind==='belt'?'巡天记录':'观测记录'}</h2><p>${description}</p>${region(o)}</section>
        <section><h2>物理解释与演化模型</h2><p>${history}</p></section>
        <section><h2>观测边界</h2><p>${limits}</p>${question>=0?textLink('#question/'+(question+1),questions[question][0]):''}</section>
        ${related.length?`<section><h2>${o.kind==='moon'?'所属系统':'相关天体'}</h2><div class="chips">${chips(related.map(b=>b.id).join(' '))}</div></section>`:''}
       </div>
       <aside><h2>${o.kind==='star'?'恒星参数':'轨道与物性'}</h2>${dataList(facts(o))}
        <p class="note">${special}${o.kind==='star'||o.kind==='belt'?'':note}</p>${unitNote}
       </aside>
      </div>
      <nav class="adjacent" aria-label="相邻条目">${prev?`<a href="#body/${prev.id}">${icon('back')} ${prev.name}</a>`:'<span></span>'}${next?textLink('#body/'+next.id,next.name):''}</nav>
    </article>`;
  }
  function tables(kind){
    const planets=kind==='planet',list=planets?worlds:moons;
    return `<div class="table-scroll" role="region" aria-label="${planets?'行星':'天然卫星'}参数表" tabindex="0">
      <table><thead><tr><th>天体</th><th>${planets?'序号':'绕行中心'}</th><th>半长轴 / ${planets?'AU':'程'}</th><th>周期 / 日</th><th>偏心率</th><th>倾角</th><th>半径 / 程</th><th>密度 / 锭每量</th></tr></thead>
       <tbody>${list.map(o=>{
         const p=elements[o.id];
         return `<tr><th scope="row"><a href="#body/${o.id}">${o.name} ${icon('go')}</a></th><td>${planets?no(o):parent(o)+(o.id==='stygia'?'质心':'')}</td><td>${planets?p.a:num(p.a/3.072,5)}</td><td>${num(p.period,6)}</td><td>${p.e}</td><td>${p.i}°</td><td>${num(p.r/3.072,5)}</td><td>${p.d.toFixed(2)}</td></tr>`;
       }).join('')}</tbody></table>
    </div><p class="note">${planets?'克瑞斯和赫玛共用绕日轨道。两星互绕周期为 2.99 日，表中列出的是绕日周期。':'以母星为绕行中心，按距离由近及远排列。斯蒂吉亚绕克瑞斯与赫玛的共同质心运行。因特德为逆行卫星，波洛的 32.4 日为朔望周期。'}</p>`;
  }
  function compare(a,b){
    const list=all.filter(o=>o.kind!=='belt'),one=k=>list.find(o=>k===o.id);
    let left=one(a)||inventory.polo,right=one(b)||inventory.interd;
    if(left===right)right=left.id==='polo'?inventory.interd:inventory.polo;
    const select=(o,n)=>`<label><small>对照 ${n}</small><select aria-label="对照天体 ${n}">${list.map(x=>`<option value="${x.id}" ${o===x?'selected':''}>${x.name}　 /　 ${x.latin}</option>`).join('')}</select></label>`;
    const wrap=main.querySelector('.compare');
    wrap.innerHTML=`<div class="pickers">${select(left,'A')}${select(right,'B')}</div><div class="comparison"></div>`;
    const [first,second]=wrap.querySelectorAll('select');
    function draw(){
      const duo=[left,right],top=Math.max(...duo.map(o=>elements[o.id].r));
      const rows=[
        ['绕行中心',o=>o.kind==='star'?'系统主星':parent(o)+(o.id==='stygia'?'质心':'')],
        ['半长轴',o=>o.kind==='star'?'—':distance(o)],['公转周期',o=>o.kind==='star'?'—':period(o)],
        ['半径',o=>length(elements[o.id].r)],['质量',o=>mass(elements[o.id].m)],
        ['平均密度',o=>num(elements[o.id].d)+' 锭/量'],
        ['重力',o=>range(elements[o.id].g,1/.75)+' 格/秒²'],
        ['温度',o=>range(elements[o.id].t)+' 开']
      ];
      const lunar=duo.every(o=>['polo','interd'].includes(o.id));
      wrap.querySelector('.comparison').innerHTML=`<div class="compare-art">${duo.map(o=>`<a href="#body/${o.id}">${img(o,true)}<span>${o.name} ${icon('go')}</span><small>${o.type}</small>
        <i title="相对半径"><b style="width:${100*elements[o.id].r/top}%"></b></i></a>`).join('')}</div>
       <p class="note">橙线按半径比例绘制，图版各自放大。非球形天体按等体积半径比较。</p>
       <table class="pair"><thead><tr><th>项目</th><th>${left.name}</th><th>${right.name}</th></tr></thead><tbody>${rows.map(([t,fn])=>`<tr><th scope="row">${t}</th><td>${fn(left)}</td><td>${fn(right)}</td></tr>`).join('')}</tbody></table>
       ${lunar?`<div class="finding"><h3>为何海潮以波洛为主？</h3><p>按轨道半长轴估算，起潮作用与卫星质量成正比，与距离的三次方成反比。因特德质量较小，轨道又高，对伊顿的起潮作用约为波洛的百万分之六。朔望和两弦前后的潮差变化主要来自波洛与新太阳的共同作用。</p>${textLink('../measure/#calendar','月相与历表')}</div>`:''}`;
    }
    for(const sel of [first,second])sel.onchange=()=>{
      const old=sel===first?left:right;
      const delta=sel.selectedIndex-list.indexOf(old);
      if(first.value===second.value)(sel===first?second:first).value=old.id;
      left=one(first.value);right=one(second.value);
      history.replaceState(history.state,'','#ephemeris/compare/'+left.id+'/'+right.id);
      draw();
      window.edsPanel?.(wrap.querySelector('.comparison'),delta);
    };
    draw();
  }
  // Diameters share one angular scale within the chosen field of view.
  function apparent(key){
    const sites=window.NovaAngles,box=main.querySelector('.angle');
    let site=Object.hasOwn(sites,key)?key:'eden',aligned=false;
    box.innerHTML=`<div class="sight"><label>观测位置<select aria-label="观测位置">${Object.entries(sites).map(([id,[name]])=>`<option value="${id}" ${id===site?'selected':''}>${name}</option>`).join('')}</select></label>
      <button type="button" aria-pressed="false" aria-controls="sky-field">日环食示意</button></div>
      <figure id="sky-field"></figure><div class="angle-notes"></div>`;
    const picker=box.querySelector('select'),mode=box.querySelector('button'),field=box.querySelector('figure');
    function draw(){
      const [name,measures,note]=sites[site];
      const discs=aligned?measures.slice(0,2):measures;
      const maximum=Math.max(...discs.map(x=>x[1])),scale=232/maximum;
      const degrees=([,d,min])=>(min?min+'° 至 ':'')+d+'°';
      const label=m=>inventory[m[0]].name+' '+degrees(m);
      mode.hidden=site!=='eden';
      mode.setAttribute('aria-pressed',String(aligned));
      mode.textContent=aligned?'返回并列对照':'日环食示意';
      const bar=maximum>10?5:maximum>5?2:maximum>1 ? .5 : .1,width=bar*scale;
      field.innerHTML=`<div class="scope"><div><span>${aligned?'食甚　/　中心重合':'视直径　/　同一角尺度'}</span><span>${name}</span></div>
       <svg role="img" aria-label="${name}，${discs.map(label).join('，')}${aligned?'，波洛遮掩日面中央':''}" viewBox="0 0 900 300">
        <path d="M0 150H900" stroke="#a8b9be" stroke-opacity=".26" stroke-dasharray="4 6"/>
        ${discs.map(([id,d],i)=>{
          const x=aligned?450:900*(i+.5)/discs.length,r=d*scale/2;
          const sun=id==='sol';
          return `<g transform="translate(${x} 150)">
           ${aligned?'':'<path d="M0 -150V-132M0 132V150" stroke="#a8b9be" stroke-width="2"/>'}
           <circle r="${r}" fill="${sun?'#ffcc77':aligned?'#0a1219':'#a8b9be'}" />
           ${r<8?'<path d="M-32 0H-12M12 0H32M0 -32V-12M0 12V32" stroke="#ff7338" stroke-width="2"/>':''}</g>`;
        }).join('')}
        <path d="M20 278v12m0-6h${width}m0-6v12" stroke="#ff7338" fill="none" stroke-width="2"/>
        <text x="${width+33}" y="291" fill="#e9ebe6" font-family="monospace" font-size="24">${bar}°</text></svg>
       <figcaption style="--items:${discs.length}">${discs.map(m=>`<a href="#body/${m[0]}">${inventory[m[0]].name} ${icon('go')}<b>${degrees(m)}</b></a>`).join('')}</figcaption></div>`;
      box.querySelector('.angle-notes').innerHTML=`<p>${note}</p>${textLink('#body/'+site,'查阅'+inventory[site].name)}<p class="note">按轨道参数推算。各图标尺随视野调整，圆盘表示视直径，十字指示微小天体的位置。图示不表示实际方位或发生时刻。</p>`;
    }
    picker.onchange=()=>{
      const delta=picker.selectedIndex-Object.keys(sites).indexOf(site);
      site=picker.value;
      aligned=false;
      history.replaceState(history.state,'','#ephemeris/sky/'+site);
      draw();
      window.edsPanel?.(field,delta);
    };
    mode.onclick=()=>{aligned=!aligned;draw();window.edsPanel?.(field,aligned?1:-1)};
    draw();
  }
  function ephemeris(mode,a,b){
    const key=['moon','planet','sky'].includes(mode)?mode:'compare';
    main.innerHTML=`<section class="wrap content">
      ${head('星历对照','02　/　ORBITAL ELEMENTS')}
      ${tabs('ephemeris',key,[['compare','双体对照'],['planet','行星表'],['moon','卫星表'],['sky','天象视径']])}
      ${key==='compare'?'<div class="compare"></div>':key==='sky'?'<div class="angle"></div>':tables(key)}
      ${unitNote}
      <p class="note">轨道数值为平均量，不代表天体此刻的位置。半径、质量和内部结构部分采用反演估值，适用范围见各天体观测记录。温度取光球、云顶或地表代表值。</p>
    </section>`;
    if(key==='compare')compare(a,b);
    if(key==='sky')apparent(a);
  }
  function historyPage(mode){
    const data=window.NovaSurvey;
    const key=['formation','methods','names'].includes(mode)?mode:'stages';
    const notes={
      names:'十颗行星和十三颗天然卫星的名称均可追溯至入系初编星表。其间既有描述外貌与轨道的舱语词汇，也有定居者从旧星表中沿用的专名。',
      stages:'入系初编星表留下了第一批可比对的位置与光谱。此后的地面观测沿用主要天体的名称，随测量精度提高修订轨道参数。',
      formation:'下列年代按星系形成后经过的伊顿年估算。不同区域可以同时演化，阶段之间存在重叠。各阶段为物理模型的解释。',
      methods:'同一项观测往往允许几种不同的解释。以下按可取得的信号类型，列出各类观测可以回答的问题和目前的限制。'
    };
    main.innerHTML=`<section class="wrap content">${head('观测志','03　/　OBSERVATION LOG')}
     ${tabs('history',key,[['stages','观测沿革'],['names','星名由来'],['methods','观测方法'],['formation','星系演化']])}
      <div class="survey-lead"><div class="serial">${key==='formation'?'演化推算':key==='names'?'入系初编星表':'伊顿联合观测'}</div><p>${notes[key]}</p></div>
      <ol class="timeline">${data[key].map(([title,p,q,ids],i)=>`<li><span class="code">${pad(i+1)}</span>
       <div><h2>${title}</h2>${key==='formation'?`<small>${p}</small>`:''}</div>
       <div>${key!=='formation'?`<p>${p}</p>`:''}<p>${q}</p>${ids?`<div class="chips">${chips(ids)}</div>`:''}</div></li>`).join('')}</ol>
      ${textLink('#questions','查看未解课题')}</section>`;
  }
  function investigations(index){
    if(!Number.isInteger(index)||index<0||index>=questions.length){
      main.innerHTML=`<section class="wrap content">${head('研究课题','04　/　OPEN QUESTIONS')}
        <div class="dossier">${questions.map(([title,ids,intro],i)=>{
          const o=inventory[ids.split(' ')[0]];
          return `<a class="case" href="#question/${i+1}"><span class="code">Q / ${pad(i+1)}</span>${img(o,true)}<div><h2>${title}</h2><p>${intro}</p></div>${icon('arrow')}</a>`;
        }).join('')}</div></section>`;
      return;
    }
    const [title,ids,intro,model,next]=questions[index],first=inventory[ids.split(' ')[0]];
    main.innerHTML=`<article class="wrap content case-page"><a class="back" href="#questions">${icon('back')} 研究课题</a>
      <div class="subject"><div><div class="serial">Q / ${pad(index+1)}　·　未解课题</div><h1>${title}</h1><p>${intro}</p></div>${plates(first)}</div>
      <div class="outline"><section><h2>现有解释</h2><p>${model}</p></section><section><h2>观测判据</h2><p>${next}</p></section><div class="chips">${chips(ids)}</div></div>
      <nav class="adjacent" aria-label="研究课题">${textLink('#questions','全部课题')}${textLink('#question/'+((index+1)%questions.length+1),'下一课题')}</nav>
    </article>`;
  }
  history.scrollRestoration='manual';
  function render(){
    const hash=location.hash.slice(1)||'system';
    const [k,id,a,b]=hash.split('/');
    const body=k==='body'&&all.find(o=>o.id===id);
    const key=body?'objects':k==='question'?'questions':nav.some(([name])=>name===k)?k:'system';
    const first=before.split('/')[0];
    const entering=(body&&first!=='body')||(k==='question'&&first==='questions');
    if(entering)savedY=scrollY;
    if(body&&first!=='body')back=first==='system'?'system':first==='objects'?before:'objects';
    const restore=(first==='body'&&hash===back)||(first==='question'&&k==='questions');
    before=hash;
    E.change(()=>{
      clearInterval(clock);
      E.tab(key);
      if(body)profile(body);
      else if(key==='objects')catalogue(id);
      else if(key==='ephemeris')ephemeris(id,a,b);
      else if(key==='history')historyPage(id);
      else if(key==='questions')investigations(k==='question'?Number(id)-1:-1);
      else overview();
      document.title=main.querySelector('h1').textContent+' · 伊顿太空探索总局';
    },'view',{y:restore?savedY:0});
  }
  addEventListener('hashchange',render);
  render();
})();
