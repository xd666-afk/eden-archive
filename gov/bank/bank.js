/* 伊顿银行　个人网银与公共服务入口 */
(()=>{
  'use strict';
  const $=(q,root=document)=>root.querySelector(q), $$=(q,root=document)=>[...root.querySelectorAll(q)];
  const {esc,pad,icon,match}=Eden;
  const {main,act,link,bar,back,data,options,toast,now,short,time,DAY,HOUR,midnight}=Life;
  const {branches,news,services,designs,simulation:cfg}=BankConfig;
  const ledger=EdenLedger,{format,amount,modes}=ledger;
  const nav=[['home','首页'],['online','个人网银'],['news','公告中心'],['guide','服务指南'],['branches','服务网点']];
  const areas=[
    ['overview','账户总览','总览','账户资料与服务状态'],
    ['assets','余额与资产','资产','查看收支与资产变化'],
    ['transfer','个人转账','转账','向指定联系人转账'],
    ['savings','个人储蓄','储蓄','存入或取出储蓄'],
    ['activity','交易流水','流水','核对明细与保存回单'],
    ['card','电子银行卡','卡片','选用卡面与暂停转账']
  ];
  const glyphs={
    overview:'M3 6h18v13H3zM3 10h18M6 15h4m3 0h4',
    assets:'M3 20h18M5 17v-4m6 4V8m6 9V4M3 9l7-5h4',
    transfer:'M2 7h19l-5-5M22 17H3l5 5',
    savings:'M5 13H2v8h19v-8h-3M2 13l5 4h10l4-4M12 2v11M7 8l5 5 5-5',
    activity:'M5 2h14v20l-4-2-3 2-3-2-4 2zM8 7h8m-8 4h8m-8 4h5',
    card:'M2 5h20v14H2zM2 10h20m-5 5h2m-6 0h2',
    branches:'M12 22C7 16 4 13 4 9a8 8 0 0 1 16 0c0 4-3 7-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    sight:'M1 12Q12-3 23 12Q12 27 1 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
    hidden:'M2 2l20 20M8 6Q16 3 23 12l-4 4m-3 2Q8 21 1 12l4-4',
    download:'M2 16v5h20v-5M12 2v14m-6-6 6 6 6-6',
    turn:'M4 8a9 9 0 0 1 16 1l2-5m-2 5-5-1m5 8a9 9 0 0 1-16-1l-2 5m2-5 5 1',
    news:'M3 8h5l12-5v16L8 14H3zM6 14l3 7h4l-3-6M8 8v6'
  };
  const glyph=id=>`<svg class="eb-glyph" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="miter"><path d="${glyphs[id]}"/></svg>`;
  const btn=(command,label,style='inline',sym='')=>`<button type="button" class="${style}" data-do="${command}">${label}${sym?glyph(sym):''}</button>`;
  const section=(title,side='')=>`<div class="eb-sec"><h2>${title}</h2>${side}</div>`;
  const line=(url,title,sub='',ic='arrow')=>`<a href="${url}" class="eb-line"><span>${title}${sub?`<small>${sub}</small>`:''}</span>${icon(ic)}</a>`;
  const blank=(title,detail,route='#online',name='返回个人网银')=>`<div class="eb-blank"><h2>${title}</h2><p>${detail}</p>${link(route,name)}</div>`;
  const box=$('#confirm-action');
  const disclosure='仅供本机模拟，无真实资金往来。';
  const personal=[...areas.map(a=>a[0]),'online','receipt'];
  let page='',id='',person,snapshot,preview='moons',flipped=false,masked=false,guest=false,pending=false;
  let mode='deposit',pocket='reserve',filter={kind:'',q:'',period:''},office={q:'',service:'',open:false};
  let receiptFrom='',removeDeck;
  const who=()=>ledger.identity(guest);
  const info=(key,otherwise)=>{try{return sessionStorage.getItem('eden.bank.ui.'+key)??otherwise}catch{return otherwise}};
  function remember(key,value){try{sessionStorage.setItem('eden.bank.ui.'+key,value)}catch{}}
  guest=info('guest','')===ledger.identity().key&&ledger.identity().resident;
  masked=info('mask','0')==='1';

  function heading(title,code){
    return `<div class="eb-heading"><div><div class="serial">EDEN BANK　/　${code}</div><h1>${title}</h1></div>${bar()}</div>`;
  }
  function headNav(key){
    const row=areas.find(a=>a[0]===key);
    const title=row?.[1]||'电子回单';
    return `<div class="eb-location">${back('#online','个人网银')}<span>/</span><h1>${title}</h1><span class="eb-name">${esc(person.alias)}　·　模拟账户</span></div>
      ${toolsNav(key)}`;
  }
  function toolsNav(key){
    return `<nav class="eb-tools" aria-label="个人网上银行">${areas.map(([k,label,short])=>`<a href="#${k}"${(k===key||key==='receipt'&&k==='activity')?' aria-current="page"':''}>${glyph(k)}<span>${short}</span></a>`).join('')}</nav>`;
  }
  function menuItems(keys){
    return `<nav class="eb-shortcuts" aria-label="常用业务">${keys.map(k=>{
      const [,name,short]=areas.find(a=>a[0]===k);
      return `<a href="#${k}">${glyph(k)}<b>${name}</b><span>${short}</span>${icon('go')}</a>`;
    }).join('')}</nav>`;
  }
  function cardSwitch(){
    return `<div class="eb-swatch" role="group" aria-label="预览电子卡面">${designs.map(([k,name,sub],i)=>`
      <button type="button" data-design="${k}" aria-pressed="${k===preview}" title="${sub}">
        <span class="eb-mini" aria-hidden="true">${BankArt.card(k)}</span>
        <span><small>${pad(i+1)}</small>${name}</span>
      </button>`).join('')}</div>`;
  }
  function home(){
    const latest=news[0],town=homeTown(),place=branches[town];
    return `<section class="eb-hero">
      ${BankArt.orbit()}
      <div class="wrap eb-hero-inner">
        <div class="eb-title">
          <div class="serial">EDEN BANK　/　个人金融</div>
          <h1>伊顿银行</h1>
          <p>为日常留一笔，为下一程存一笔。</p>
          <div class="actions">${act('#online','进入个人网银')}${link('#branches','查询网点')}</div>
          <small>${disclosure}</small>
        </div>
        <section class="eb-showcase" aria-label="伊顿风物电子卡面" aria-roledescription="轮播"></section>
      </div>
    </section>
    <div class="wrap eb-newsflash"><a href="#notice/${latest[0]}">${glyph('news')}<b>最新公告</b><span>${latest[3]}</span>${icon('arrow')}</a>${bar()}</div>
    <div class="wrap eb-lower">
      ${menuItems(['assets','transfer','savings','activity','card'])}
      <div class="eb-grid">
        <section>${section('银行公告',link('#news','全部公告'))}${newsList(news.slice(0,3))}</section>
        <section>${section('网点服务',link('#branches','全部网点'))}
          <div class="eb-local"><div class="eb-code">${Rail.code(town)}　/　${Rail.name(town)}</div>
          <h3>${place[0]}</h3><p>${place[1]}</p>${hours(town)}
          <div class="actions">${link('#branch/'+town,'到达路线')}${link('#guide','服务指南')}</div></div>
        </section>
      </div>
    </div>`;
  }
  function newsList(list){
    return list.map(([key,date,kind,title])=>`<a class="eb-newsrow" href="#notice/${key}"><small>${date}</small><strong>${kind}</strong><span>${title}</span>${icon('arrow')}</a>`).join('');
  }
  function newsPage(){
    return `${heading('银行公告中心','公告')}<div class="eb-grid">
      <section>${section('近期公告','<small>伊顿纪元</small>')}${newsList(news)}</section>
      <aside>${section('常用查询')}${line('#branches','查询网点营业时间')}${line('#guide/card','卡片服务指南')}${line('#activity','查找电子回单')}</aside></div>`;
  }
  function article(){
    const item=news.find(a=>a[0]===id);
    if(!item)return blank('未找到这份公告','请在公告中心重新选取。','#news','查看公告');
    const [,date,type,title,paragraphs,route,name]=item;
    return `<article class="eb-article">${back('#news','银行公告中心')}
      <div class="serial">${type}　/　伊顿纪元 ${date}</div><h1>${title}</h1>
      ${paragraphs.map(t=>`<p>${t}</p>`).join('')}<div class="actions">${act(route,name)}${link('#guide','服务指南')}</div>
      ${section('其他公告')}${newsList(news.filter(a=>a!==item).slice(0,2))}</article>`;
  }
  function guide(){
    const topics=[
      ['account','个人账户',[
        ['需要先登记居民卡吗？','可以直接使用访客账户。已在本机领取居民卡的居民，进入网银时会看到自己的独立账户。居民卡只用于区分账本和显示称呼、所在地。访客与居民的余额和流水各自保留，可从账户总览切换。','../services/#profile','居民卡服务'],
        ['更换设备后能看到原来的流水吗？','记录保存在当前设备的这个浏览器中。清除站点数据或结束无痕浏览可能使记录丢失。不同设备之间不自动同步。可在交易流水页导出筛选后的明细。','#activity','导出交易明细'],
        ['如何重新体验？','在账户总览选择“重置本账户”，经确认后恢复示例余额、流水和初始卡面。只影响当前模拟账户，不会改动居民卡、邮单、车票或其他账本。','#overview','管理本机账户']
      ]],
      ['funds','转账与储蓄',[
        ['转账需要填写哪些资料？',`从名单选择模拟收款人、金额和用途。单笔不超过 ${format(cfg.transferLimit)}，且不得超过可用余额。确认前请核对代号。金额均为模拟数值，请勿填写真实金融资料。`,'#transfer','办理转账'],
        ['为何存入储蓄后总资产不变？','存入储蓄时，可用余额下降，储蓄余额等额增加。两者之和是总资产。储蓄可分次取回，目标仅供参考。当前不计算利息。','#savings','办理储蓄'],
        ['回单上的入账时间如何读？','所有网点和回单都使用伊顿统一时间。每时六十四分，跨城无需换算。储蓄划转在明细中按可用余额的收支方向标记。','../measure/#clock','核对统一授时']
      ]],
      ['card','卡片与网点',[
        ['怎样暂停或恢复转账？','在电子银行卡页选择暂停转账，核对后确认。暂停期间仍可查阅流水、存取本人储蓄和更换卡面。需要转账时在同一页面恢复即可。','#card','管理电子银行卡'],
        ['保存的卡面可以付款吗？','卡面图片仅供收藏，不含支付凭据。所有转账均在本机模拟，收款人和金额均为虚构。','#card','查看卡面'],
        ['怎样找到可办理卡片业务的网点？','在网点查询中选择卡片服务，勾选“正在营业”，再选择网点查看入口方位与车站换乘。','#branches/card','查询卡片网点']
      ]]
    ];
    const active=topics.find(t=>t[0]===id)||topics[0];
    return `${heading('银行服务指南','办理须知')}<div class="eb-side">
      <nav aria-label="指南分类" class="eb-guidenav">${topics.map(([k,name],i)=>`<a href="#guide/${k}"${k===active[0]?' aria-current="page"':''}><span>${pad(i+1)}</span>${name}${icon('arrow')}</a>`).join('')}</nav>
      <section class="eb-questions">${active[2].map(([q,a,url,label],i)=>`<details${i===0?' open':''}><summary>${q}${icon('down')}</summary><p>${a}</p>${link(url,label,url[0]==='#'?'arrow':'go')}</details>`).join('')}</section></div>`;
  }

  function homeTown(){
    const town=ledger.identity().town;
    return Object.hasOwn(branches,town)?town:'landing';
  }
  function isOpen(key,at=now()){
    const tick=at-midnight(at);
    const clock=stamp=>Number(stamp.slice(0,2))*HOUR+Number(stamp.slice(3))*60;
    const b=branches[key];
    return clock(b[3])<=tick&&tick<clock(b[4]);
  }
  const hours=k=>`<div class="eb-hours"><span data-hours="${k}">${isOpen(k)?'营业中':'已休息'}</span><time>${branches[k][3]} – ${branches[k][4]}</time><small>EUT</small></div>`;
  const tags=k=>`<div class="eb-tags">${branches[k][5].map(s=>`<span>${services[s]}</span>`).join('')}</div>`;
  function offices(){
    return `${heading('服务网点','北地六城')}
      <form class="eb-filter" id="places" role="search">
        <label>城市或网点<input type="search" name="q" maxlength="36" placeholder="搜索城市、地标或网点" value="${esc(office.q)}"></label>
        <label>办理业务<select name="service">${options([['','全部业务'],...Object.entries(services)],office.service)}</select></label>
        <label class="eb-check"><input type="checkbox" name="open"${office.open?' checked':''}>正在营业</label>
        ${btn('clear-places','清除筛选')}
      </form>
      <div class="eb-count" aria-live="polite"></div><div class="eb-places"></div>`;
  }
  function showPlaces(){
    const pref=homeTown();
    const keys=[pref,...Object.keys(branches).filter(k=>k!==pref)].filter(k=>{
      const b=branches[k];
      return match([Rail.name(k),Rail.code(k),...b.slice(0,3),...b[5].map(s=>services[s])].join(' '),office.q)&&
        (!office.service||b[5].includes(office.service))&&(!office.open||isOpen(k));
    });
    $('.eb-count').textContent=`共 ${keys.length} 处网点　/　每日按伊顿统一时间营业`;
    $('.eb-places').innerHTML=keys.length?keys.map(k=>{
      const [name,address]=branches[k];
      return `<a class="eb-branch" href="#branch/${k}">
        <div class="eb-code">${Rail.code(k)}　/　${Rail.name(k)}${icon('go')}</div>
        <h2>${name}</h2><p>${address}</p>${hours(k)}${tags(k)}</a>`;
    }).join(''):`<div class="eb-blank"><h2>没有符合条件的网点</h2><p>可更换地标、业务或营业条件。</p>${btn('clear-places','查看全部网点')}</div>`;
  }
  function branch(){
    if(!Object.hasOwn(branches,id))return blank('未找到网点','请从网点名录选择。','#branches','查看全部网点');
    const [name,address,path]=branches[id];
    return `<div class="eb-led">${back('#branches','所有网点')}${bar()}</div>
      <div class="eb-grid eb-destination">
        <section>
          <div class="serial">${Rail.code(id)}　/　${Rail.name(id)}</div><h1>${name}</h1>
          <p>${address}</p>${hours(id)}
          ${section('到达路线')}<p>${path}</p><div class="actions">${act('../transport/#stations/'+id,'车站与换乘','','go')}${link('#online','个人网上银行')}</div>
        </section>
        <aside>${section('受理业务')}${branches[id][5].map(s=>line(({basic:'#overview',statement:'#activity',saving:'#savings',card:'#card'})[s],services[s],'在个人网银办理')).join('')}
          ${line('#guide/card','到访前须知')}</aside></div>`;
  }
  let lastMinute;
  function tick(){
    const t=now(),clock=EUT.date(t);
    for(const el of $$('[data-date]'))el.textContent=clock.label;
    for(const el of $$('[data-clock]'))el.textContent=clock.clock;
    const minute=Math.floor(t/60);
    if(lastMinute!==minute&&page==='branches'&&office.open&&$('.eb-places'))showPlaces();
    if(lastMinute!==minute){
      for(const el of $$('[data-hours]')){
        el.dataset.active=String(isOpen(el.dataset.hours,t));
        el.textContent=el.dataset.active==='true'?'营业中':'已休息';
      }
      lastMinute=minute;
    }
  }

  const value=n=>masked?'••••••':format(n);
  const eye=()=>`<button type="button" data-do="mask" class="eb-eye" title="${masked?'显示':'隐藏'}金额" aria-label="${masked?'显示':'隐藏'}金额">${glyph(masked?'hidden':'sight')}</button>`;
  const status=()=>snapshot.data.lock?'已暂停转账':'转账可用';
  const totals=()=>`<div class="eb-bal"><div>可用余额<b>${value(snapshot.cash)}</b></div><div>储蓄余额<b>${value(snapshot.saved)}</b></div></div>`;
  const label=()=>person.resident?`${esc(person.alias)}　/　居民模拟账户`:'访客　/　本机模拟账户';
  function online(){
    const {data:d,total,rows}=snapshot;
    return `${heading('个人网上银行','个人金融')}${toolsNav('online')}
      <div class="eb-net">
        <section class="eb-portfolio">
          <a class="eb-person" href="#overview">${label()} ${icon('go')}</a>
          <div class="eb-concept">总资产 · ${cfg.caption} ${eye()}</div><strong class="eb-big">${value(total)}</strong>
          ${totals()}
          <div class="actions">${act('#transfer','办理转账')}${link('#savings','管理储蓄')}${link('#assets','资产明细')}</div>
        </section>
        <a class="eb-pass" href="#card" aria-label="查看电子银行卡">${BankArt.card(d.skin,d.id)}<span>电子银行卡　/　${status()} ${icon('arrow')}</span></a>
      </div>
      <div class="eb-grid">
        <section>${section('最近交易',link('#activity','全部流水'))}${rowsList(rows.slice(-3).reverse())}</section>
        <aside>${section('账户服务')}${line('#overview','个人账户总览',d.id)}${line('#card','更换卡面与管理转账')}${line('#guide/account','本机账户使用说明')}</aside>
      </div>`;
  }
  function overview(){
    const {data:d,cash,saved,total}=snapshot;
    const alternative=person.resident||person.canSwitch;
    return `<div class="eb-grid">
      <section>${section('账户资料',eye())}
        ${data([['持有人',person.alias],['账户代号',d.id],['账户类型',person.resident?'居民模拟账户':'访客模拟账户'],['登记地',person.resident?Rail.name(person.town):'未登记'],['电子卡',designs.find(a=>a[0]===d.skin)[1]+'　/　'+status()],['可用余额',value(cash)],['储蓄余额',value(saved)],['总资产',value(total)]],'eb-facts')}
        <div class="actions">${act('#assets','查看资产')}${link('#card','电子银行卡')}</div>
      </section>
      <aside>${section('居民卡与账本')}
        <p class="eb-copy">${alternative?'本机已登记居民卡。访客和居民各用一本账，切换时原有记录分别保留。':'访客可直接办理模拟业务。在居民服务网领取居民卡后，可使用独立的居民账本，原有访客记录保留。'}</p>
        ${alternative?btn('switch',person.resident?'切换至访客账户':'切换至居民账户','eb-line') :''}
        ${line('../services/#profile',alternative?'查看居民卡':'登记居民卡','伊顿居民服务网','go')}
        ${line('#activity','导出交易明细')}
        <div class="eb-note"><h3>重置本账户</h3><p>清除当前账本的交易与卡片设置，恢复初始示例。不影响其他账户及公共服务。</p>
        ${btn('reset','重置本账户')}</div>
      </aside>
    </div>`;
  }
  function graph(){
    const start=midnight(now())-7*DAY,rows=snapshot.rows;
    let incoming=0,outgoing=0,pos=0,last=0;
    const points=Array.from({length:8},(_,i)=>{
      const day=start+i*DAY;
      while(pos<rows.length&&rows[pos].at<day+DAY){
        const row=rows[pos++];
        last=row.total;
        if(row.at>=start&&row.kind!=='opening'){
          if(row.net>0)incoming+=row.net;
          else outgoing-=row.net;
        }
      }
      const d=EUT.date(day);
      return {title:d.label,label:i===7?'今日':d.n===480?'校历':(Math.floor(d.n/40)+1)+'.'+pad(d.n%40+1),value:last};
    });
    const values=points.map(p=>p.value), high=Math.max(...values),low=Math.min(...values);
    const xy=points.map((p,i)=>[32+96*i,high===low?97:160-126*(p.value-low)/(high-low)]);
    return `<div class="eb-chart">
      ${section('近八日总资产','<small>按日末余额，今日截至当前</small>')}
      ${masked?'<p class="eb-copy">金额已隐藏</p>':`<svg viewBox="0 0 736 216" role="img" aria-label="八日总资产折线">
        <g stroke="#a8b9be44">${[34,76,118,160].map(y=>`<path d="M32 ${y}h672"/>`).join('')}</g>
        <polygon points="32,180 ${xy.join(' ')} 704,180" fill="#ff733812"/>
        <polyline points="${xy.join(' ')}" fill="none" stroke="#ff7338" stroke-width="3"/>
        ${points.map(({title,label,value:n},i)=>{
          const [x,y]=xy[i];
          return `<g><title>${title}　${format(n)}</title><circle cx="${x}" cy="${y}" r="5" fill="#ff7338" stroke="#0e151b" stroke-width="2"/>
             <text x="${x}" y="207" text-anchor="middle" fill="#bfcfd4" font-size="19">${label}</text></g>`;
        }).join('')}</svg>
        <details class="eb-numbers"><summary>逐日余额 ${icon('down')}</summary>${data(points.map(p=>[p.title,format(p.value)]),'eb-facts')}</details>`}
      <div class="eb-bal"><div>近八日转入与入账<b>${value(incoming)}</b></div><div>近八日消费与转出<b>${value(outgoing)}</b></div></div>
      <p class="eb-hint">不计入上期结转和本人储蓄划转。</p>
    </div>`;
  }
  function assets(){
    const {cash,total,pockets}=snapshot;
    const split=[['可用余额',cash],...Object.entries(pockets).map(([k,v])=>[cfg.pockets[k].name,v])];
    return `<div class="eb-grid">
      <section>${section('资产构成',eye())}<p class="eb-hint">总资产 · ${cfg.caption}</p><strong class="eb-big">${value(total)}</strong>
        ${masked?'':`<div class="eb-parts">${split.map(([,n])=>`<i style="width:${total?100*n/total:0}%"></i>`).join('')}</div>`}
        <div class="eb-keys">${split.map(([name,n])=>`<div><i></i>${name}<small>${masked?'':(total?100*n/total:0).toFixed(1)+'%'}</small><b>${value(n)}</b></div>`).join('')}</div>
        <div class="actions">${act('#savings','管理储蓄')}${link('#activity','收支明细')}</div>
      </section>${graph()}</div>`;
  }
  function cardPage(){
    const d=snapshot.data,chosen=designs.find(a=>a[0]===preview),active=preview===d.skin;
    return `<div class="eb-grid eb-manage">
      <section class="eb-gallery">
        <button class="eb-flip" data-do="flip" aria-label="查看${flipped?'正面':'背面'}">${BankArt.card(preview,d.id,flipped)}</button>
        <div class="eb-card-actions">${btn('flip',flipped?'查看正面':'查看背面','inline','turn')}${btn('picture','保存卡面','inline','download')}</div>
      </section>
      <aside>
        ${section('电子卡面','<small>伊顿风物　'+pad(designs.indexOf(chosen)+1)+' / '+pad(designs.length)+'</small>')}
        ${cardSwitch()}
        <h3>${chosen[1]}　/　${chosen[2]}</h3>
        <p class="eb-copy">切换卡面保留账户和流水。图片仅供收藏，无支付功能。</p>
        ${active?`<div class="eb-current">${icon('check')} 当前卡面</div>`:btn('skin','选用「'+chosen[1]+'」','act')}
        <div class="eb-note"><h3>${status()}</h3><p>暂停后无法向他人转账，仍可存取本人储蓄或查阅流水。</p>
          <div class="actions">${btn('lock',d.lock?'恢复转账':'暂停转账','act ghost')}${link('#guide/card','卡片服务指南')}</div>
        </div>
      </aside>
    </div>`;
  }

  const counterparty=r=>r.kind==='transfer'?cfg.contacts[r.ref].name:r.kind==='deposit'||r.kind==='withdraw'?cfg.pockets[r.ref].name:r.note;
  const sign=n=>(n>0?'+':'')+format(n);
  const signed=n=>masked?'••••••':sign(n);
  function rowsList(rows){
    return `<div class="eb-rows">${rows.map(r=>`<a href="#receipt/${r.number}">
      <span class="eb-type">${modes[r.kind]}</span><span class="eb-desc"><b><span class="eb-kind">${modes[r.kind]}　</span>${esc(counterparty(r))}</b>
      <small>${short(r.at)}　${Life.clock(r.at)}${r.kind==='transfer'?'　'+esc(r.note):''}</small></span>
      <span class="eb-sum${r.change>0?' eb-in':''}">${signed(r.change)}</span>${icon('go')}</a>`).join('')}</div>`;
  }
  function amountBox(limit,all){
    const quick=cfg.suggestions.filter(n=>n<=limit);
    return `<label class="eb-money"><span>金额 <small>${cfg.caption}</small></span><input name="sum" type="text" inputmode="decimal" placeholder="${amount(0,false)}" maxlength="16" aria-describedby="funds-error" required autocomplete="off"></label>
      <div class="eb-quick">${quick.map(n=>`<button type="button" data-sum="${n}">${Number(amount(n,false))}</button>`).join('')}${all&&limit?`<button type="button" data-sum="${limit}">全部</button>`:''}</div>
      <p id="funds-error" role="alert"></p>`;
  }
  function transfer(){
    const {cash,data:d}=snapshot;
    return `<div class="eb-grid">
      <section>
        ${section('转账信息','<small>仅限模拟收款人</small>')}
        <div class="eb-available">可用余额 ${value(cash)}　/　单笔上限 ${format(cfg.transferLimit)}</div>
        ${d.lock?blank('已暂停转账','如需办理转账，请先在电子银行卡页恢复。','#card','管理电子银行卡'):`
        <form id="funds" data-kind="transfer" novalidate class="eb-form">
          <label>收款人<select name="payee" required aria-describedby="funds-error">
            <option value="">选择模拟收款人</option>
            ${options(Object.entries(cfg.contacts).map(([k,p])=>[k,p.name+'　/　'+Rail.name(p.town)+'　'+p.code]),'')}
          </select></label>
          ${amountBox(Math.min(cfg.transferLimit,cash),false)}
          <label>用途<select name="purpose">${options(cfg.purposes.map(v=>[v,v]),cfg.purposes[0])}</select></label>
          <button type="submit" class="act">核对转账 ${icon('arrow')}</button>
        </form>`}
      </section>
      <aside>${section('转出账户',eye())}
        <div class="eb-account-detail">
          <h3>${label()}</h3><small>${d.id}</small><div class="eb-concept">可用余额</div>
          <strong class="eb-big">${value(cash)}</strong>
          <p class="eb-hint">单笔上限 ${format(cfg.transferLimit)}　/　${status()}</p>
        </div>
        <p class="eb-copy">请核对收款代号和金额。确认后仅扣减本机模拟余额。</p>
        <div class="actions">${link('#activity','查阅流水')}${link('#guide/funds','转账须知')}</div>
      </aside>
    </div>`;
  }
  function savings(){
    const {pockets,cash,saved}=snapshot,debit=mode==='deposit',max=debit?cash:pockets[pocket];
    return `<div class="eb-grid">
      <section>${section('储蓄项目',eye())}
        <div class="eb-bal"><div>可用余额<b>${value(cash)}</b></div><div>储蓄合计<b>${value(saved)}</b></div></div>
        <div class="eb-plans" role="group" aria-label="选择储蓄项目">
          ${Object.entries(cfg.pockets).map(([key,{name,goal}])=>{
            const progress=Math.min(100,Math.floor(pockets[key]*100/goal));
            return `<button type="button" data-pocket="${key}" aria-pressed="${pocket===key}">
              <b>${name}</b><strong>${value(pockets[key])}</strong>
              ${masked?'':`<span class="eb-meter"><i style="width:${progress}%"></i></span><small>目标 ${format(goal)}</small><small>${progress}%</small>`}
            </button>`;
          }).join('')}
        </div>
        <p class="eb-hint">储蓄目标仅供参考，可随时存取，当前模拟账户不计息。</p>
      </section>
      <section>${section('存取储蓄','<small>'+cfg.pockets[pocket].name+'</small>')}
        <div class="eb-pair" role="group" aria-label="选择存取方式">
          ${['deposit','withdraw'].map(k=>`<button type="button" data-mode="${k}" aria-pressed="${mode===k}">${modes[k]}</button>`).join('')}
        </div>
        <form id="funds" data-kind="${mode}" class="eb-form" novalidate>
          <p class="eb-copy">${debit?'可用余额　→　'+cfg.pockets[pocket].name:cfg.pockets[pocket].name+'　→　可用余额'}<br>可${modes[mode]} ${value(max)}</p>
          ${amountBox(max,true)}
          <button type="submit" class="act">核对${modes[mode]} ${icon('arrow')}</button>
        </form>
      </section></div>`;
  }
  function ask(title,body,label,fn){
    if(pending||box.open)return;
    $('#confirm-title').textContent=title;
    $('#confirm-detail').innerHTML=body;
    $('button[value="ok"]',box).textContent=label;
    box.returnValue='';
    const here=location.href,original=snapshot;
    box.onclose=()=>{
      if(box.returnValue!=='ok'||pending)return;
      if(here!==location.href||original!==snapshot){toast('页面已变更，请重新核对。');return}
      fn();
    };
    box.showModal();
  }
  function review(form){
    const f=Life.formData(form),kind=form.dataset.kind,isPay=kind==='transfer';
    const action={kind,n:ledger.parse(f.sum),ref:isPay?f.payee:pocket,note:f.purpose};
    const error=isPay&&!action.ref?'请选择一位模拟收款人。':ledger.validate(snapshot.data,action);
    if(error){
      const input=isPay&&!action.ref?form.elements.payee:form.elements.sum;
      $('#funds-error').textContent=error;
      input.setAttribute('aria-invalid','true');
      input.focus();
      return;
    }
    const next=ledger.book(ledger.apply(snapshot.data,action));
    const contact=cfg.contacts[action.ref];
    const pairs=isPay?[['收款人',contact.name+' · '+Rail.name(contact.town)],['收款代号',contact.code],['用途',f.purpose]]:
      [['项目',cfg.pockets[pocket].name],['操作后该项余额',value(next.pockets[pocket])]];
    const verb=modes[kind];
    ask('请核对'+verb+'信息',`<strong class="eb-confirm-money">${format(action.n)}</strong>
      ${data([...pairs,['操作后可用余额',value(next.cash)]],'eb-facts')}
      <p>${isPay?'确认后将从本机模拟余额扣除。':'本人账户间划转，总资产不变。'}${disclosure}</p>`,
      '确认'+verb,()=>write(action,'已'+verb,record=>{
        receiptFrom=record.rows.at(-1).number;
        location.hash='receipt/'+receiptFrom;
      }));
  }
  function activity(){
    return `${section('收支明细',eye())}
      <form class="eb-filter" id="history" role="search">
        <label>查找记录<input name="q" type="search" value="${esc(filter.q)}" maxlength="48" placeholder="姓名、用途或回单号"></label>
        <label>交易类型<select name="kind">${options([['','全部类型'],...Object.entries(modes)],filter.kind)}</select></label>
        <label>时间范围<select name="period">${options([['','全部时间'],['1','今日'],['8','近八日'],['40','近四十日']],filter.period)}</select></label>
        ${btn('clear-history','清除筛选')}
      </form>
      <div class="eb-result"><p class="eb-count" aria-live="polite"></p>${btn('csv','导出明细','inline','download')}</div>
      <div id="results"></div>`;
  }
  function filtered(){
    const since=filter.period?midnight(now())-(Number(filter.period)-1)*DAY:-Infinity;
    return snapshot.rows.filter(r=>r.at>=since&&(!filter.kind||filter.kind===r.kind)&&
      match([modes[r.kind],counterparty(r),r.note,r.number,time(r.at),cfg.contacts[r.ref]?.code||''].join(' '),filter.q)).reverse();
  }
  function showActivity(){
    const list=filtered();
    $('.eb-count').textContent=`共 ${list.length} 笔　/　按可用余额变动列示`;
    $('[data-do="csv"]').disabled=!list.length;
    $('#results').innerHTML=list.length?rowsList(list):`<div class="eb-blank"><h2>未找到相符的记录</h2><p>试试缩短检索词或扩大日期范围。</p>${btn('clear-history','查看全部流水')}</div>`;
  }
  function receiptPairs(r,hide){
    const display=hide?value:format;
    return [['回单号',r.number],['入账时间',EUT.date(r.at).label+'　'+EUT.date(r.at).clock+' EUT'],['本方代号',snapshot.data.id],
      ...(r.kind==='transfer'?[['收款人',counterparty(r)],['收款代号',cfg.contacts[r.ref].code]]:[]),
      ['摘要',r.note],['可用余额变动',hide?signed(r.change):sign(r.change)],['入账后可用余额',display(r.cash)],['入账后储蓄合计',display(r.saved)]];
  }
  function receipt(){
    const r=snapshot.rows.find(r=>r.number===id);
    if(!r)return blank('未找到这笔交易','本机的当前账户中没有此回单。','#activity','查阅交易流水');
    return `<div class="eb-receipt"><div class="eb-proof">
      <div class="eb-proof-head"><img src="../archive/bank/mark.svg" alt="">伊顿银行　/　电子回单 ${eye()}</div>
      <div class="eb-code">${icon('check')} ${modes[r.kind]}${r.number===receiptFrom?'成功':'已入账'}</div>
      <strong class="eb-big">${signed(r.change)}</strong>
      ${data(receiptPairs(r,true),'eb-facts')}
      <p class="eb-hint">本机模拟回单 · 无真实支付效力</p></div>
      <div class="actions">${btn('slip','保存回单','act','download')}${link('#activity','交易流水')}${link('#online','返回网银')}</div></div>`;
  }

  function download(file,blob){
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.download=file;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function saveText(type){
    if(type==='raw'){
      download('EdenBank-local.json',new Blob([snapshot.raw],{type:'application/json'}));return;
    }
    if(type==='slip'){
      const r=snapshot.rows.find(r=>r.number===id);
      const content=['伊顿银行　/　电子回单　/　'+modes[r.kind],...receiptPairs(r,false).map(row=>row.join('　')),disclosure].join('\r\n');
      download(r.number+'.txt',new Blob(['\ufeff',content],{type:'text/plain;charset=utf-8'}));return;
    }
    const csv=[['模拟回单号','统一时间','类型','对象','摘要','可用余额变动','可用余额','储蓄合计'],
      ...filtered().map(r=>[r.number,time(r.at),modes[r.kind],counterparty(r),r.note,amount(r.change,false),amount(r.cash,false),amount(r.saved,false)])]
      .map(row=>row.map((s,i)=>{
        let v=String(s).replaceAll('"','""');
        if(i<5&&/^[\s]*[=+\-@]/.test(v))v="'"+v;
        return '"'+v+'"';
      }).join(',')).join('\r\n');
    download('EdenBank-'+snapshot.data.serial+'.csv',new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
  }
  async function savePicture(){
    const k=preview,source=BankArt.card(k,snapshot.data.id);
    const url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml;charset=utf-8'}));
    try{
      const picture=new Image();
      picture.src=url;
      await picture.decode();
      const canvas=document.createElement('canvas');
      canvas.width=2400;canvas.height=1470;
      canvas.getContext('2d').drawImage(picture,0,0,2400,1470);
      const image=await new Promise(resolve=>canvas.toBlob(resolve));
      if(!image)throw Error();
      download('EdenBank-'+k+'.png',image);
    }catch{
      download('EdenBank-'+k+'.svg',new Blob([source],{type:'image/svg+xml;charset=utf-8'}));
    }finally{URL.revokeObjectURL(url)}
  }
  function invalid(){
    return `<div class="eb-blank"><h1>无法读取本机账本</h1><p>本账户数据不完整或版本不符。原记录未改动，可先保存原档。重置后无法恢复。</p>
      <div class="actions">${btn('raw','保存原档','act')}${btn('reset','重置本账户','act ghost')}${link('#home','银行首页')}</div></div>`;
  }
  async function write(action,message,done){
    if(pending)return;
    pending=true;
    const before=location.href;
    try{
      const result=await ledger.commit(snapshot,action,who);
      if(location.href!==before||result.key!==who().key)return;
      snapshot=result;
      if(done)done(result);
      else refresh();
      if(message)toast(message);
    }catch(error){
      refresh();
      toast(error.message||'操作未成功，请核对本机账本。');
    }finally{pending=false}
  }
  const views={home,news:newsPage,notice:article,guide,branches:offices,branch,online,overview,assets,transfer,savings,activity,card:cardPage,receipt};
  function draw(enter=false){
    removeDeck?.();
    removeDeck=null;
    const isPersonal=personal.includes(page);
    if(isPersonal){
      person=who();snapshot=ledger.open(person);
      if(page==='card'&&enter&&!snapshot.invalid){
        preview=designs.some(d=>d[0]===id)?id:snapshot.data.skin;
        flipped=false;
      }
    }
    const title=nav.concat(areas).find(a=>a[0]===page)?.[1]||
      ({notice:'公告详情',branch:'网点详情',receipt:'电子回单'})[page]||'伊顿银行';
    document.title=page==='home'?'伊顿银行':title+' | 伊顿银行';
    Eden.tab(isPersonal?'online':({notice:'news',branch:'branches'})[page]||page);
    const error=isPersonal&&snapshot.invalid;
    const caution=isPersonal&&snapshot.temporary?'<p role="alert" class="storage-note">当前浏览器无法持久保存。账本仅在此页有效，离开或刷新前请保存回单。</p>':'';
    const top=isPersonal&&page!=='online'&&!error?headNav(page):'';
    const html=error?invalid():views[page]();
    main.innerHTML=page==='home'?html:`<div class="wrap eb-page">${caution}${top}${html}</div>`;
    if(page==='home')removeDeck=BankDeck.mount($('.eb-showcase'),preview);
    if(!error&&page==='activity')showActivity();
    if(page==='branches')showPlaces();
    lastMinute=null;tick();
  }
  function refresh(focus){
    if(box.open)box.close('cancel');
    const y=window.scrollY;
    draw();
    window.scrollTo({top:y,behavior:'instant'});
    if(focus)$(focus)?.focus({preventScroll:true});
  }
  function route(e){
    if(box.open)box.close('cancel');
    const [key,arg='']=location.hash.slice(1).split('/');
    const newPage=Object.hasOwn(views,key)?key:'home';
    Eden.change(()=>{
      if(newPage==='branches'&&page!=='branch')office={q:'',service:Object.hasOwn(services,arg)?arg:'',open:false};
      if(newPage==='activity'&&page!=='receipt')filter={q:'',kind:'',period:''};
      if(newPage==='savings'){mode='deposit';pocket='reserve'}
      if(newPage!=='receipt')receiptFrom='';
      page=newPage;id=arg;
      draw(true);
    },'view',{from:e?.oldURL});
  }
  function search(form){
    if(form.id==='history'){
      filter=Life.formData(form);
      showActivity();
    }else if(form.id==='places'){
      office={...Life.formData(form),open:form.elements.open.checked};
      showPlaces();lastMinute=null;tick();
    }
  }
  main.addEventListener('submit',e=>{
    e.preventDefault();
    if(e.target.id==='funds')review(e.target);
    else search(e.target);
  });
  function input(e){
    const form=e.target.form;
    if(!form)return;
    if(form.id==='funds'){
      $('#funds-error').textContent='';
      for(const el of $$('[aria-invalid]',form))el.removeAttribute('aria-invalid');
    }else search(form);
  }
  main.addEventListener('input',input);
  // 搜索框失焦时还有一次 change。此时替换列表会移除已经按下的链接。
  main.addEventListener('change',e=>{if(e.target.matches('select,input[type=checkbox]'))input(e)});
  main.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button||pending)return;
    const {do:cmd,design,mode:next,pocket:key,sum}=button.dataset;
    if(design&&page==='card'){
      preview=design;flipped=false;
      // 从首页进入时链接指定了款式。手动换图同步此链接，不替用户选用卡面。
      if(id){
        id=design;
        history.replaceState(history.state,'','#card/'+design);
      }
      refresh(`[data-design="${design}"]`);return;
    }
    if(key||next){
      if(key)pocket=key;
      if(next)mode=next;
      refresh(key?`[data-pocket="${key}"]`:`[data-mode="${next}"]`);
      return;
    }
    if(sum){
      const field=$('#funds').elements.sum;
      field.value=amount(Number(sum),false);
      input({target:field});return;
    }
    switch(cmd){
      case 'mask':{
        const form=$('#funds'),values=form&&Life.formData(form);
        masked=!masked;remember('mask',masked?'1':'0');
        refresh('[data-do="mask"]');
        if(values)for(const [k,v] of Object.entries(values))$('#funds').elements[k].value=v;
        break;
      }
      case 'switch':
        guest=!guest;
        remember('guest',guest?ledger.identity().key:'');
        filter={kind:'',q:'',period:''};receiptFrom='';
        refresh();toast('已切换至'+(guest?'访客':'居民')+'账户');break;
      case 'reset':
        ask('重置本账户？',`<p>当前${person.resident?'居民':'访客'}账户的流水、卡面与转账状态将恢复到初始示例。原记录无法恢复，其他账户不受影响。</p>`,'确认重置',
          ()=>write({kind:'reset'},'本账户已恢复初始示例',()=>{if(page==='online')refresh();else location.hash='online'}));break;
      case 'skin':write({kind:'skin',ref:preview},'电子卡面已更新');break;
      case 'lock':{
        const lock=!snapshot.data.lock;
        ask(lock?'暂停电子卡转账？':'恢复电子卡转账？',`<p>${lock?'暂停后将不能向他人转账。本人储蓄存取与查询不受影响，可随时恢复。':'恢复后可以向模拟联系人转账。'}</p>`,
          lock?'确认暂停':'确认恢复',()=>write({kind:'lock',ref:lock},lock?'已暂停转账':'已恢复转账'));break;
      }
      case 'flip':flipped=!flipped;refresh('.eb-flip');break;
      case 'picture':savePicture();break;
      case 'raw':saveText(cmd);break;
      case 'csv':case 'slip':
        if(masked)ask('保存含金额的文件？','<p>当前页面已隐藏金额。保存的文件将列出完整模拟金额。</p>','保存文件',()=>saveText(cmd));
        else saveText(cmd);
        break;
      case 'clear-history':filter={q:'',kind:'',period:''};refresh('#history input');break;
      case 'clear-places':office={q:'',service:'',open:false};refresh('#places input');break;
    }
  });
  function sync(){
    if(!personal.includes(page)||pending)return;
    const p=who(),current=ledger.open(p);
    if(p.key===person.key&&p.alias===person.alias&&p.town===person.town&&p.canSwitch===person.canSwitch&&current.raw===snapshot.raw)return;
    if(page==='card'&&!current.invalid)preview=current.data.skin;
    if(box.open)box.close('cancel');
    refresh();toast('本机账户已更新，请重新核对。');
  }
  Eden.header('bank',nav);
  window.addEventListener('storage',e=>{
    if(!e.key||e.key===snapshot?.key||e.key==='eden.life.v1.profile')sync();
  });
  window.addEventListener('pageshow',e=>{if(e.persisted){sync();lastMinute=null;tick()}});
  window.addEventListener('hashchange',route);
  setInterval(tick,1000);
  route();
})();
