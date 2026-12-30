/* 伊顿中央银行 · 站内导航、旧版业务衔接与账户界面。 */
(()=>{
  'use strict';
  const $=(q,root=document)=>root.querySelector(q), $$=(q,root=document)=>[...root.querySelectorAll(q)];
  const {esc,pad,icon,match}=Eden;
  const {main,act,link,back,data,options,toast,time,DAY,HOUR,midnight}=Life;
  const {branches,news,services,designs,simulation:cfg}=BankConfig;
  const ledger=EdenLedger,{format,amount,modes}=ledger;
  const now=()=>BankConfig.snapshot.at;
  const short=t=>EUT.date(t).label.split('年 ')[1];
  const bar=()=>`<div class="service-clock cb-clock"><i></i><span>伊顿纪元 <b>${EUT.date(now()).label}</b></span><time>${Life.clock(now())}</time><span>EUT · 秋</span></div>`;
  const nav=[['home','首页'],['online','公众银行'],['business','企业银行'],['currency','货币管理'],['finance','金融信息'],
    ['branches','营业网点'],['guide','业务指南'],['rights','权益保障'],['news','银行公告']];
  const areas=[
    ['overview','账户总览','总览','账户资料与服务状态'],
    ['assets','余额与资产','资产','查看收支与资产变化'],
    ['transfer','个人转账','转账','向指定联系人转账'],
    ['savings','个人储蓄','储蓄','存入或取出储蓄'],
    ['activity','交易流水','流水','核对明细与保存回单'],
    ['card','实体卡与存折','卡片','卡面预选、挂失与补领']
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
  const personal=[...areas.map(a=>a[0]),'online','receipt','orders','order','requests','request','apply'];
  const corporate=['business','payment','payroll','stages','credit','journal','deal','voucher','file','filing','filings'];
  const publicInfo=BankPublic({heading,section});
  const company=()=>corporate.includes(page);
  let role='reader',roleKey='',desk;
  let page='',id='',person,snapshot,preview='moons',flipped=false,masked=false,guest=false,pending=false;
  let mode='deposit',pocket='reserve',filter={kind:'',q:'',period:''},office={q:'',service:'',open:false};
  let removeDeck;
  const who=()=>ledger.identity(guest,company());
  const info=(key,otherwise)=>{try{return sessionStorage.getItem('eden.bank.ui.'+key)??otherwise}catch{return otherwise}};
  function remember(key,value){try{sessionStorage.setItem('eden.bank.ui.'+key,value)}catch{}}
  guest=info('guest','')===ledger.identity().key&&ledger.identity().resident;
  masked=info('mask','0')==='1';

  function heading(title,code){
    return `<div class="eb-heading"><div><div class="serial">EDEN CENTRAL BANK　/　${code}</div><h1>${title}</h1></div>${bar()}</div>`;
  }
  function headNav(key){
    const row=areas.find(a=>a[0]===key);
    const title=row?.[1]||({orders:'转账进度',order:'业务凭条',requests:'业务申请',request:'申请回执',apply:'申请与预约'})[key]||'电子回单';
    return `<div class="eb-location">${back('#online','个人网银')}<span>/</span><h1>${title}</h1><span class="eb-name">${esc(person.alias)}　·　模拟账户</span></div>
      ${toolsNav(['order','orders'].includes(key)?'transfer':key)}`;
  }
  function toolsNav(key){
    return `<nav class="eb-tools" aria-label="公众银行业务">${[...areas,['requests','业务申请','申请']].map(([k,label,short])=>`<a href="#${k}"${(k===key||key==='receipt'&&k==='activity'||['request','apply'].includes(key)&&k==='requests')?' aria-current="page"':''}>${glyph(k==='requests'?'news':k)}<span>${short}</span></a>`).join('')}</nav>`;
  }
  function menuItems(keys){
    return `<nav class="eb-shortcuts" aria-label="常用业务">${keys.map(k=>{
      const [,name,short]=areas.find(a=>a[0]===k);
      return `<a href="#${k}">${glyph(k)}<b>${name}</b><span>${short}</span>${icon('go')}</a>`;
    }).join('')}</nav>`;
  }
  function cardSwitch(){
    return `<div class="eb-swatch" role="group" aria-label="预览实体卡图样">${designs.map(([k,name,sub],i)=>`
      <button type="button" data-design="${k}" aria-pressed="${k===preview}" title="${sub}">
        <span class="eb-mini" aria-hidden="true">${BankArt.card(k)}</span>
        <span><small>${pad(i+1)}</small>${name}</span>
      </button>`).join('')}</div>`;
  }
  function home(){
    const latest=news[0],town=homeTown();
    return `<section class="eb-hero">
      ${BankArt.orbit()}
      <div class="wrap eb-hero-inner">
        <div class="eb-title">
          <div class="serial">EDEN CENTRAL BANK　/　总行</div>
          <h1>伊顿中央银行</h1>
          <p>服务居民与企业，办理货币发行与结算。</p>
          <div class="actions">${act('#online','公众银行')}${act('#business','企业银行','ghost')}</div>
          <small>${disclosure}</small>
        </div>
        <section class="eb-showcase" aria-label="伊顿风物实体卡图样" aria-roledescription="轮播"></section>
      </div>
    </section>
    <div class="wrap eb-newsflash"><a href="#notice/${latest[0]}">${glyph('news')}<b>最新公告</b><span>${latest[3]}</span>${icon('arrow')}</a>${bar()}</div>
    <div class="wrap eb-lower">
      ${menuItems(['assets','transfer','savings','activity','card'])}
      <div class="eb-grid">
        <section>${section('银行公告',link('#news','全部公告'))}${newsList(news.slice(0,3))}</section>
        <section>${section('网点服务',link('#branches','全部网点'))}
          <div class="eb-local"><div class="eb-code">${Rail.code(town)}　/　${Rail.name(town)}</div>
          <h3>${Rail.name(town)}分行</h3><p>柜台业务　/　个人与企业服务</p>${hours(town)}
          <div class="actions">${link('#branch/'+town,'到访指南')}${link('#guide','业务指南')}</div></div>
        </section>
      </div>
      <div class="cb-directory">${[
        ['currency','货币管理','筹的沿革、票币图鉴与兑换'],
        ['finance','金融信息','利率、试算与经营审计'],
        ['rights','权益保障','保障金、无障碍服务与申诉'],
        ['guide/org','总行与分行','机构职责与议会监督']
      ].map(([key,name,desc])=>line('#'+key,name,desc)).join('')}</div>
    </div>`;
  }
  function newsList(list){
    return list.map(([key,date,kind,title])=>`<a class="eb-newsrow" href="#notice/${key}"><small>${date}</small><strong>${kind}</strong><span>${title}</span>${icon('arrow')}</a>`).join('');
  }
  function newsPage(){
    const tabs=[['','全部'],['rates','利率'],['policy','政策'],['business','业务'],['service','服务'],['outage','中断'],['audit','审计']];
    const filter=tabs.find(([k])=>k===id)||tabs[0];
    const list=filter[0]?news.filter(n=>n[2]===filter[1]||filter[0]==='service'&&n[2]==='卡片'):news;
    return `${heading('银行公告','通知与公示')}<div class="eb-grid">
      <section><nav class="cb-tabs subnav" aria-label="公告分类">${tabs.map(([k,t])=>`<a href="#news${k?'/'+k:''}"${filter[0]===k?' aria-current="page"':''}>${t}</a>`).join('')}</nav>
        ${list.length?newsList(list):`<div class="eb-blank"><h2>本期暂无${filter[1]}公告</h2><p>${id==='outage'?'如遇专线故障，请按原编号核对进度，勿重复提交。':'年度资料经核定后在经营与审计栏目公布。'}</p>${id==='outage'?link('#guide/lines','服务中断办理指引'):link('#finance/audit','经营与审计')}</div>`}</section>
      <aside>${section('常用查询')}${line('#branches','营业网点')}${line('#guide/card','卡片与存折')}${line('#orders','汇款进度')}${line('#currency/issue','发行与回收')}</aside></div>`;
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
  function homeTown(){
    const town=ledger.identity().town;
    return Object.hasOwn(branches,town)?town:'landing';
  }
  function isOpen(key){
    const tick=now()-midnight(now());
    const clock=stamp=>Number(stamp.slice(0,2))*HOUR+Number(stamp.slice(3))*60;
    const b=branches[key];
    return clock(b.open)<=tick&&tick<clock(b.close);
  }
  const hours=k=>`<div class="eb-hours"><span data-active="${isOpen(k)}">${isOpen(k)?'营业时段':'休息时段'}</span><time>${branches[k].open} – ${branches[k].close}</time><small>EUT · 示例</small></div>`;
  const tags=k=>`<div class="eb-tags">${branches[k].offers.map(s=>`<span>${services[s]}</span>`).join('')}</div>`;
  function offices(){
    return `${heading('营业网点','北地六城')}
      <form class="eb-filter" id="places" role="search">
        <label>城市或分行<input type="search" name="q" maxlength="36" placeholder="搜索城市或业务" value="${esc(office.q)}"></label>
        <label>办理业务<select name="service">${options([['','全部业务'],...Object.entries(services)],office.service)}</select></label>
        <label class="eb-check"><input type="checkbox" name="open"${office.open?' checked':''}>时段内</label>
        ${btn('clear-places','清除筛选')}
      </form>
      <div class="eb-count" aria-live="polite"></div><div class="eb-places"></div>
      <div class="eb-grid cb-gap"><section>${section('总行与营业厅')}
      <p class="eb-copy">总行负责发行、储备与中央结算。居民及企业的日常业务由城市分行所属营业厅受理。名录列示本期六城服务示例，具体地址、开放时段和自动柜员机分布以各分行公告为准。</p>
      ${link('#guide/org','机构职能')}</section><aside>${section('其他渠道')}${line('#guide/account','电话银行与邮件通知')}${line('#rights/access','无障碍与流动服务')}${line('#guide/lines','线路中断时的柜台服务')}</aside></div>`;
  }
  function showPlaces(){
    const pref=homeTown();
    const keys=[pref,...Object.keys(branches).filter(k=>k!==pref)].filter(k=>{
      const b=branches[k];
      return match([Rail.name(k)+'分行',Rail.code(k),...b.offers.map(s=>services[s])].join(' '),office.q)&&
        (!office.service||b.offers.includes(office.service))&&(!office.open||isOpen(k));
    });
    $('.eb-count').textContent=`共 ${keys.length} 处　/　按本期示例时段筛选`;
    $('.eb-places').innerHTML=keys.length?keys.map(k=>`<a class="eb-branch" href="#branch/${k}">
        <div class="eb-code">${Rail.code(k)}　/　直属分行${icon('go')}</div>
        <h2>${Rail.name(k)}分行</h2>${hours(k)}${tags(k)}</a>`).join(''):
        `<div class="eb-blank"><h2>没有符合条件的分行</h2><p>可更换城市、业务或时段。</p>${btn('clear-places','查看全部分行')}</div>`;
  }
  function branch(){
    if(!Object.hasOwn(branches,id))return blank('未找到分行','请从网点名录选择。','#branches','查看全部分行');
    return `<div class="eb-led">${back('#branches','所有网点')}${bar()}</div>
      <div class="eb-grid eb-destination">
        <section><div class="serial">${Rail.code(id)}　/　直属分行</div><h1>${Rail.name(id)}分行</h1>${hours(id)}
          ${section('到访前须知')}<p>办理身份或账户变更，请备妥身份证明及原凭据。企业经办人请另携登记资料与授权文件。柜台办理现金存取及存折补登，部分自动柜员机可办理现金业务。</p>
          <p>本页按城市列示服务示例。营业厅地址、电话及自动柜员机位置尚未公布。</p>
          <div class="actions">${act('#apply/open/'+id,'预约开户')}${link('../transport/#stations/'+id,'车站与换乘','go')}</div>
        </section>
        <aside>${section('业务入口')}${branches[id].offers.map(s=>line(({basic:'#overview',statement:'#activity',saving:'#savings',card:'#card'})[s],services[s])).join('')}
          ${line('#apply/visit/'+id,'上门服务预约')}${line('#file/register/'+id,'企业办理')}${line('#guide/card','卡片与存折办理须知')}</aside></div>`;
  }

  const value=n=>masked?'••••••':format(n);
  const eye=()=>`<button type="button" data-do="mask" class="eb-eye" title="${masked?'显示':'隐藏'}金额" aria-label="${masked?'显示':'隐藏'}金额">${glyph(masked?'hidden':'sight')}</button>`;
  const status=()=>snapshot.lost.card?'已挂失':snapshot.lock?'已暂停转账':'转账可用';
  const totals=()=>`<div class="eb-bal"><div>可用余额<b>${value(snapshot.cash)}</b></div><div>储蓄余额<b>${value(snapshot.saved)}</b></div></div>`;
  const label=()=>person.resident?`${esc(person.alias)}　/　居民模拟账户`:'访客　/　本机模拟账户';
  function online(){
    const {data:d,total,rows}=snapshot;
    return `${heading('公众银行','个人网上银行')}${toolsNav('online')}
      <div class="eb-net">
        <section class="eb-portfolio">
          <a class="eb-person" href="#overview">${label()} ${icon('go')}</a>
          <div class="eb-concept">总资产 · ${cfg.caption} ${eye()}</div><strong class="eb-big">${value(total)}</strong>
          ${totals()}
          <div class="actions">${act('#transfer','办理转账')}${link('#savings','管理储蓄')}${link('#assets','资产明细')}</div>
        </section>
        <a class="eb-pass" href="#card" aria-label="查看实体卡与存折">${BankArt.card(snapshot.skin,d.id)}<span>实体卡与存折　/　${status()} ${icon('arrow')}</span></a>
      </div>
      ${desk.pending()}<div class="eb-grid">
        <section>${section('最近交易',link('#activity','全部流水'))}${rowsList(rows.slice(-3).reverse())}</section>
        <aside>${section('账户服务')}${line('#overview','个人账户总览',d.id)}${line('#orders','转账进度与撤销')}${line('#card','实体卡、存折与挂失')}${line('#requests','预约、贷款与申请回执')}${line('#rights','领取保障金与申诉')}${line('#guide/account','本机账户使用说明')}</aside>
      </div>`;
  }
  function overview(){
    const {data:d,cash,saved,total}=snapshot;
    const alternative=person.resident||person.canSwitch;
    return `<div class="eb-grid">
      <section>${section('账户资料',eye())}
        ${data([['持有人',person.alias],['账户代号',d.id],['账户类型',person.resident?'居民模拟账户':'访客模拟账户'],['归属分行',Rail.name(snapshot.branch)+'分行'],['实体卡',designs.find(a=>a[0]===snapshot.skin)[1]+'　/　'+status()],['存折',snapshot.lost.book?'已挂失':'正常'],['账面余额',value(snapshot.posted)],['保留额度',value(snapshot.held)],['可用余额',value(cash)],['储蓄余额',value(saved)],['总资产',value(total)]],'eb-facts')}
        <div class="actions">${act('#assets','查看资产')}${link('#card','实体卡与存折')}</div>
      </section>
      <aside>${section('居民卡与账本')}
        <p class="eb-copy">${alternative?'本机已登记居民卡。访客和居民各用一本账，切换时原有记录分别保留。':'访客可直接办理模拟业务。在居民服务网领取居民卡后，可使用独立的居民账本，原有访客记录保留。'}</p>
        ${alternative?btn('switch',person.resident?'切换至访客账户':'切换至居民账户','eb-line') :''}
        ${line('../services/#profile',alternative?'查看居民卡':'登记居民卡','伊顿居民服务网','go')}
        ${line('#activity','打印及导出账单')}${line('#apply/change','资料变更申请')}${desk.networkBox()}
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
    const split=[['可用余额',cash],['结算保留',snapshot.held],...Object.entries(pockets).map(([k,v])=>[cfg.pockets[k].name,v])];
    return `<div class="eb-grid">
      <section>${section('资产构成',eye())}<p class="eb-hint">总资产 · ${cfg.caption}</p><strong class="eb-big">${value(total)}</strong>
        ${masked?'':`<div class="eb-parts">${split.map(([,n])=>`<i style="width:${total?100*n/total:0}%"></i>`).join('')}</div>`}
        <div class="eb-keys">${split.map(([name,n])=>`<div><i></i>${name}<small>${masked?'':(total?100*n/total:0).toFixed(1)+'%'}</small><b>${value(n)}</b></div>`).join('')}</div>
        <div class="actions">${act('#savings','管理储蓄')}${link('#activity','收支明细')}</div>
      </section>${graph()}</div>`;
  }
  function cardPage(){
    const d=snapshot.data,chosen=designs.find(a=>a[0]===preview),active=preview===snapshot.skin;
    return `<div class="eb-grid eb-manage">
      <section class="eb-gallery">
        <button class="eb-flip" data-do="flip" aria-label="查看${flipped?'正面':'背面'}">${BankArt.card(preview,d.id,flipped)}</button>
        <div class="eb-card-actions">${btn('flip',flipped?'查看正面':'查看背面','inline','turn')}${btn('picture','保存卡面','inline','download')}</div>
      </section>
      <aside>
        ${section('实体卡图样','<small>伊顿风物　'+pad(designs.indexOf(chosen)+1)+' / '+pad(designs.length)+'</small>')}
        ${cardSwitch()}
        <h3>${chosen[1]}　/　${chosen[2]}</h3>
        <p class="eb-copy">预选图样不会更换已发实体卡。保存的图样仅供收藏，到柜台核验后申领或换领。</p>
        ${active?`<div class="eb-current">${icon('check')} 当前卡面</div>`:btn('skin','选用「'+chosen[1]+'」','act')}
        <div class="eb-note"><h3>${snapshot.lost.card?'实体卡已挂失':status()}</h3>
          <p>暂停转账不影响本人储蓄和查账。挂失后须持凭据到柜台核验。</p>
          <div class="actions">${snapshot.lost.card?'':btn('lock',snapshot.lock?'恢复转账':'暂停转账','act ghost')+loss('card','挂失实体卡')}${link('#apply/card','申领与补办')}</div>
          <h3>存折　/　${snapshot.lost.book?'已挂失':'正常'}</h3>
          <div class="actions">${snapshot.lost.book?'':loss('book','挂失存折')}${link('#apply/book','申领存折')}${link('#requests','挂失回执')}</div>
        </div>${desk.networkBox()}
      </aside>
    </div>`;
  }
  function loss(ref,label){return `<button class="inline" data-loss="${ref}">${label}</button>`}
  const counterparty=r=>r.party|| (r.kind==='transfer'?cfg.contacts[r.ref].name:r.kind==='deposit'||r.kind==='withdraw'?cfg.pockets[r.ref].name:r.note);
  const sign=n=>(n>0?'+':'')+format(n);
  const signed=n=>masked?'••••••':sign(n);
  function rowsList(rows,path='#receipt'){
    return `<div class="eb-rows">${rows.map(r=>`<a href="${path}/${r.number}">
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
        ${snapshot.lock?blank('已暂停转账','请在卡片页核对止付或挂失状态。','#card','管理实体卡与存折'):`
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
        <p class="eb-copy">提交后先保留额度，待分行结算后收款方入账。普通个人转账免费。</p>
        <div class="actions">${link('#orders','转账进度与撤销')}${link('#guide/funds','转账须知')}</div>${desk.pending()}${desk.networkBox()}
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
        <p class="eb-hint">分项均为活期储蓄。目标仅供参考，账户不会自动计息。定期业务须经柜台确认。</p>
        <div class="actions">${link('#apply/fixed','定期储蓄预约')}${link('#finance/savings','利息试算')}</div>${desk.networkBox()}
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
      <p>${isPay?'确认后仅保留额度，收款方尚未入账。':'本人账户间划转，总资产不变。'}${disclosure}</p>`,
      '确认'+verb,()=>write(action,isPay?'指令已受理，等待结算':'已'+verb,record=>{
        if(isPay){location.hash='order/'+record.orders.at(-1).number;return}
        location.hash='receipt/'+record.rows.at(-1).number;
      }));
  }
  function activity(){
    return `${desk.pending()}${section('收支明细',eye())}
      <form class="eb-filter" id="history" role="search">
        <label>查找记录<input name="q" type="search" value="${esc(filter.q)}" maxlength="48" placeholder="姓名、用途或回单号"></label>
        <label>交易类型<select name="kind">${options([['','全部类型'],...Object.entries(modes).filter(([k])=>!['invoice','payroll','stage'].includes(k))],filter.kind)}</select></label>
        <label>时间范围<select name="period">${options([['','全部时间'],['1','今日'],['8','近八日'],['40','近四十日']],filter.period)}</select></label>
        ${btn('clear-history','清除筛选')}
      </form>
      <div class="eb-result"><p class="eb-count" aria-live="polite"></p><div class="actions">${link('#orders','转账进度')}${btn('print','打印账单')}${btn('csv','导出明细','inline','download')}</div></div>
      <div id="results"></div>`;
  }
  function filtered(){
    const since=filter.period?midnight(now())-(Number(filter.period)-1)*DAY:-Infinity;
    if(company())return [...snapshot.rows].reverse();
    return snapshot.rows.filter(r=>r.at>=since&&(!filter.kind||filter.kind===r.kind)&&
      match([modes[r.kind],counterparty(r),r.note,r.number,time(r.at),cfg.contacts[r.ref]?.code||''].join(' '),filter.q)).reverse();
  }
  function showActivity(){
    const list=filtered();
    $('.eb-count').textContent=`共 ${list.length} 笔　/　按账面余额变动列示`;
    $('[data-do="csv"]').disabled=!list.length;
    $('#results').innerHTML=list.length?rowsList(list):`<div class="eb-blank"><h2>未找到相符的记录</h2><p>试试缩短检索词或扩大日期范围。</p>${btn('clear-history','查看全部流水')}</div>`;
  }
  function receiptPairs(r,hide){
    const display=hide?value:format;
    return [['回单号',r.number],['入账时间',EUT.date(r.at).label+'　'+EUT.date(r.at).clock+' EUT'],['本方代号',snapshot.data.id],
      r.order&&['业务编号',r.order],r.party&&['交易对象',r.party],...(r.kind==='transfer'?[['收款代号',cfg.contacts[r.ref].code],!r.party&&['收款人',counterparty(r)]]:[]),
      ['摘要',r.note],['账面变动',hide?signed(r.change):sign(r.change)],['当时账面余额',display(r.posted)],['当时可用余额',display(r.cash)],
        ['当时保留额度',display(r.held)],!company()&&['当时储蓄合计',display(r.saved)]].filter(Boolean);
  }
  function receipt(){
    const r=snapshot.rows.find(r=>r.number===id);
    const history=company()?'#journal':'#activity',home=company()?'#business':'#online';
    if(!r)return blank('未找到这笔交易','本机的当前账户中没有此回单。',history,'查阅交易流水');
    const o=r.order&&snapshot.orders.find(t=>t.number===r.order);
    return `<div class="eb-receipt"><div class="eb-proof">
      <div class="eb-proof-head"><img src="../archive/bank/mark.svg" alt="">伊顿中央银行　/　入账回单 ${eye()}</div>
      <div class="eb-code">${icon('check')} ${modes[r.kind]}已入账${o?.correction&&r.kind!=='reverse'?' · 后续已冲正':''}</div>
      <strong class="eb-big">${signed(r.change)}</strong>
      ${data(receiptPairs(r,true),'eb-facts')}
      <p class="eb-hint">本机模拟回单 · 无真实支付效力</p></div>
      <div class="actions">${btn('slip','保存回单','act','download')}${btn('print','打印回单')}${o?link((company()?'#deal/':'#order/')+o.number,'业务凭条'):''}${link(history,'交易流水')}${link(home,'返回网银')}</div></div>`;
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
      download('EdenBank-local.json',new Blob([snapshot.legacyRaw??snapshot.raw],{type:'application/json'}));return;
    }
    if(type==='slip'){
      const r=snapshot.rows.find(r=>r.number===id);
      const content=['伊顿中央银行　/　电子回单　/　'+modes[r.kind],...receiptPairs(r,false).map(row=>row.join('　')),disclosure].join('\r\n');
      download(r.number+'.txt',new Blob(['\ufeff',content],{type:'text/plain;charset=utf-8'}));return;
    }
    const csv=[['模拟回单号','统一时间','类型','对象','摘要','账面变动（筹）','账面余额（筹）','保留额度（筹）','可用余额（筹）','储蓄合计（筹）'],
      ...filtered().map(r=>[r.number,time(r.at),modes[r.kind],counterparty(r),r.note,amount(r.change,false),amount(r.posted,false),amount(r.held,false),amount(r.cash,false),amount(r.saved,false)])]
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
    if(snapshot.legacy)return `<div class="eb-blank"><h1>发现旧版模拟账本</h1>
      <p>旧版记录将原样保留。可以先下载备份，再选择如何启用本期账户。</p>
      <p>${snapshot.old?'可按原数值导入余额、流水和卡面，按 0.1 筹记账。原账户转账按已结算保留。'+(snapshot.old.shift?'旧账有晚于本期的记录，导入时将整组平移至本期，保留顺序和间隔。':''):esc(snapshot.reason)}</p>
      <div class="actions">${snapshot.old?btn('migrate','确认导入旧账','act'):''}${btn('fresh','使用新示例','act ghost')}${btn('raw','保存旧账原档')}</div></div>`;
    return `<div class="eb-blank"><h1>无法读取本机账本</h1><p>本账户数据不完整或版本不符。原记录未改动，可先保存原档。</p>
      ${company()?'<p>企业样户损坏时可选择经办人身份恢复示例。</p><label class="cb-role">本机角色<select id="recovery-role">'+options(Object.entries(BankConfig.roles),role)+'</select></label>':''}
      <div class="actions">${btn('raw','保存原档','act')}${btn('reset','重置本账户','act ghost')}${link('#home','银行首页')}</div></div>`;
  }
  async function write(action,message,done){
    if(pending)return;
    pending=true;
    const before=location.href;
    try{
      const result=await ledger.commit(snapshot,action,who,role);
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
  const infoPage=()=>publicInfo.render(page,id);
  const views={home,news:newsPage,notice:article,guide:infoPage,rights:infoPage,finance:infoPage,currency:infoPage,
    branches:offices,branch,online,overview,assets,transfer,savings,activity,card:cardPage,receipt,voucher:receipt};
  const counters={orders:'orders',order:'order',requests:'requests',request:'request',apply:'application',business:'business',
    payment:'payment',payroll:'payroll',stages:'stages',credit:'credit',journal:'journal',deal:'order',file:'application',filings:'requests',filing:'request'};
  for(const [route,view] of Object.entries(counters))views[route]=()=>desk[view]();
  function draw(enter=false){
    removeDeck?.();
    removeDeck=null;desk=null;
    const isPersonal=personal.includes(page),biz=company(),isAccount=isPersonal||biz;
    if(isAccount){
      person=who();snapshot=ledger.open(person);
      if(!biz||roleKey!==person.key)role='reader';
      roleKey=person.key;
      if(!snapshot.invalid){
        desk=BankCounter({s:snapshot,person,page,id,role,section,heading,line,btn,blank,ask,write,eye,value,rowsList,back,refresh,
          setRole:next=>{if(!Object.hasOwn(BankConfig.roles,next))return;role=next;refresh('[data-role]')}});
        if(page==='card'&&enter){
          preview=designs.some(d=>d[0]===id)?id:snapshot.skin;
          flipped=false;
        }
      }
    }
    const title=nav.concat(areas).find(a=>a[0]===page)?.[1]||
      ({notice:'公告详情',branch:'分行详情',receipt:'入账回单',orders:'转账进度',order:'业务凭条',apply:'申请与预约',
        requests:'业务申请',request:'申请回执',payment:'订单付款',payroll:'工资代发',stages:'阶段拨付',credit:'生产融资',journal:'结算对账',
        deal:'付款凭条',file:'企业申请',filings:'企业申请',filing:'企业回执',voucher:'对账凭证'})[page];
    document.title=page==='home'?BankConfig.confirmed.name:title+' | '+BankConfig.confirmed.name;
    const current=isPersonal?'online':biz?'business':({notice:'news',branch:'branches'})[page]||page;
    Eden.tab(current);
    headerState();
    const error=isAccount&&snapshot.invalid;
    const caution=isAccount&&snapshot.temporary?'<p role="alert" class="storage-note">当前浏览器无法持久保存。账本仅在此页有效，离开或刷新前请保存回单。</p>':'';
    const top=error&&biz?'<div class="eb-heading"><h1>企业银行</h1></div>':error?'':biz?desk.title():isPersonal&&page!=='online'?headNav(page):'';
    const html=error?invalid():views[page]();
    const printTitle=isAccount&&!error?`<div class="cb-print">伊顿中央银行　/　${title}　·　${snapshot.data.id}　·　${time(now())} EUT　/　本机模拟</div>`:'';
    main.dataset.bank=page;
    main.innerHTML=page==='home'?html:`<div class="wrap eb-page specimen">${printTitle}${caution}${top}${html}</div>`;
    if(page==='home')removeDeck=BankDeck.mount($('.eb-showcase'),preview);
    if(!error&&page==='activity')showActivity();
    if(page==='branches')showPlaces();
    const recovery=$('#recovery-role');
    if(recovery)recovery.onchange=()=>{role=recovery.value};
    desk?.init();publicInfo.init();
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
      showPlaces();
    }
  }
  main.addEventListener('submit',e=>{
    e.preventDefault();
    if(e.target.id==='funds')review(e.target);
    else if(e.target.dataset.operation)desk?.submit(e.target);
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
    if(desk?.click(button))return;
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
        const form=$('#funds,.cb-business-form'),values=form&&Life.formData(form);
        masked=!masked;remember('mask',masked?'1':'0');
        refresh('[data-do="mask"]');
        if(values){
          const fresh=$('#funds,.cb-business-form');
          for(const [k,v] of Object.entries(values)){
            const el=fresh.elements[k];
            if(el.type==='checkbox')el.checked=true;else el.value=v;
          }
          fresh.dispatchEvent(new Event('input'));
        }
        break;
      }
      case 'switch':
        guest=!guest;
        remember('guest',guest?ledger.identity().key:'');
        filter={kind:'',q:'',period:''};
        refresh();toast('已切换至'+(guest?'访客':'居民')+'账户');break;
      case 'migrate':
        write({kind:'migrate'},'旧账已导入，原档保留');break;
      case 'fresh':
        write({kind:'reset'},'已启用新示例，原档保留');break;
      case 'reset':{
        const target=company()?'business':'online';
        ask('重置本账户？',`<p>当前${company()?'企业':person.resident?'居民':'访客'}样户的流水、指令、申请与设置将恢复初始状态。请先导出需要保留的凭据。其他账户不受影响。</p>`,'确认重置',
          ()=>write({kind:'reset'},'本账户已恢复初始示例',()=>{if(page===target)refresh();else location.hash=target}));break;
      }
      case 'print':window.print();break;
      case 'save-proof':{
        const text=$('.eb-proof').innerText.split('打印')[0];
        download(id+'.txt',new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));break;
      }
      case 'skin':write({kind:'skin',ref:preview},'实体卡图样已更新');break;
      case 'lock':{
        const lock=!snapshot.lock;
        ask(lock?'暂停账户转账？':'恢复账户转账？',`<p>${lock?'暂停后将不能向他人转账。本人储蓄存取与查询不受影响，可随时恢复。':'恢复后可以向模拟联系人转账。'}</p>`,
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
    if(!(personal.includes(page)||company())||pending)return;
    const p=who(),current=ledger.open(p);
    if(p.key===person.key&&p.alias===person.alias&&p.town===person.town&&p.canSwitch===person.canSwitch&&current.raw===snapshot.raw&&current.legacyRaw===snapshot.legacyRaw)return;
    if(page==='card'&&!current.invalid)preview=current.skin;
    if(box.open)box.close('cancel');
    refresh();toast('本机账户已更新，请重新核对。');
  }
  Eden.header('bank',nav);
  // 宽屏横列，窄屏将同一组次要入口收拢，保留页首单行导航。
  const navEl=$('.portal-header nav'),more=document.createElement('div');
  more.className='cb-more';
  more.innerHTML=`<button type="button" aria-expanded="false" aria-controls="cb-links">更多 ${icon('down')}</button>
    <div id="cb-links" hidden>${nav.slice(4).map(([k,v])=>`<a href="#${k}">${v}${icon('go')}</a>`).join('')}</div>`;
  navEl.append(more);
  const btnMore=$('button',more),moreLinks=$('#cb-links');
  function toggleMore(on){
    moreLinks.hidden=!on;btnMore.setAttribute('aria-expanded',String(on));
  }
  function headerState(){
    toggleMore(false);
    more.classList.toggle('current',!!$('a[aria-current]',moreLinks));
  }
  btnMore.onclick=()=>toggleMore(moreLinks.hidden);
  moreLinks.onclick=()=>toggleMore(false);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!moreLinks.hidden){toggleMore(false);btnMore.focus()}
  });
  for(const name of ['focusin','pointerdown'])document.addEventListener(name,e=>{if(!more.contains(e.target))toggleMore(false)});
  window.addEventListener('storage',e=>{
    if(!e.key||e.key===snapshot?.key||e.key===person?.legacy||e.key==='eden.life.v1.profile')sync();
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
  window.addEventListener('hashchange',route);
  route();
})();
