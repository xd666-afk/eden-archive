(() => {
  const E=Eden, {icon,esc,org,record,link,orgURL,caseURL,bookURL,image,pad}=E, main=document.querySelector('main');
  const sections=[['offices','机构名录'],['records','议事档案'],['procedure','职权与程序']];
  E.header('council',sections);
  const crumb=(id,text)=>`<a class="backline" href="#${id}">${icon('back')}${text}</a>`;
  const emblem=id=>`<img src="/eden-archive/gov/archive/council/emblems/${id}.svg" alt="" width="86" height="86">`;
  const stamp=i=>`<span class="office-no">${pad(i+1)}</span>`;
  const line=title=>`<h2 class="group-title">${title}</h2>`;
  const photoData=[
    [65,'登陆城 · 议会广场','议会大厦东侧的短跨厅室与老城广场'],
    [66,'议会大厦 · 议会厅','半环形议席沿阶梯向下排列'],
    [47,'老城 · 记忆圣殿','方舟号船腹下方的支承廊道']
  ];
  let shot=0,group='all',query='';
  const offsets={offices:0,records:0};
  function feature(index){
    let [art,caption,alt]=photoData[index];
    return `<img class="hero-photo" src="${image(art)}" alt="${alt}" fetchpriority="high">
       <figcaption><span>${caption}</span>${photoData.map(([_,label],i)=>`<button type="button" data-slide="${i}" aria-label="查看${label}" aria-pressed="${index===i}">${pad(i+1)}</button>`).join('')}</figcaption>`
  }
  function officeTile(o,i){
    return `<a class="office-tile" href="#office/${o.id}" style="--i:${Math.min(9,i)}">
      <div class="office-seal">${emblem(o.id)}</div>
      <div class="office-name"><h3>${o.name}</h3><p>${o.duty}</p></div>
      ${icon('go')}</a>`;
  }
  function directory(){
    document.title='机构名录 | 伊顿议会';
    main.innerHTML=`<section class="civic-hero wrap">
        <figure>${feature(shot)}</figure>
        <div class="civic-title"><div class="eyebrow"><i></i>EDEN PARLIAMENT　/　01</div>
        <h1>机构名录</h1><p>查阅议会职权、执行委员分工与地方公共事务。<br>历届专案按授权期限单独列录。</p>
        <a href="#procedure" class="branch">议案如何形成决议 ${icon('arrow')}</a></div>
      </section>
      <div class="wrap directory">
       <div class="filterbar"><div class="filters" role="group" aria-label="机构分类">
        ${[['all','全部'],...E.groups].map(([id,label])=>`<button data-filter="${id}" aria-pressed="${group===id}">${label}<sup>${pad(E.orgs.filter(o=>id==='all'||o.group===id).length)}</sup></button>`).join('')}
       </div><label class="searchbox">${icon('search')}<input type="search" value="${esc(query)}" placeholder="检索机构或职责" aria-label="检索机构或职责"></label></div>
       <div class="org-list"></div></div>`;
    const search=main.querySelector('input');
    search.oninput=()=>{query=search.value;renderDirectory()};
    const fig=main.querySelector('figure');
    fig.onclick=e=>{
      const trigger=e.target.closest('button');
      if(!trigger||shot===Number(trigger.dataset.slide))return;
      window.edsPanel?.(fig,trigger);
      shot=Number(trigger.dataset.slide);
      fig.innerHTML=feature(shot);
      if(!e.detail)fig.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    };
    for(const btn of main.querySelectorAll('[data-filter]')){
      btn.onclick=()=>{
        if(group===btn.dataset.filter)return;
        window.edsPanel?.(main.querySelector('.org-list'),btn);
        group=btn.dataset.filter;
        for(const button of main.querySelectorAll('[data-filter]'))button.setAttribute('aria-pressed',String(group===button.dataset.filter));
        renderDirectory();
      };
    }
    renderDirectory();
  }
  function renderDirectory(){
    const found=E.orgs.filter(o=>(o.group===group||group==='all')&&E.match([o.name,o.label,o.duty,o.intro,o.scope,o.example,E.group(o.group)[1]].join(' '),query));
    const list=main.querySelector('.org-list');
    list.innerHTML=`<p role="status" class="result-count">${query.trim()?'检索到 '+found.length+' 项':''}</p>`+
      (found.length?E.groups.map(([id,name,desc],i)=>{
        const members=found.filter(o=>o.group===id);
        if(!members.length)return '';
        return `<section class="org-group"><div class="group-intro">${stamp(i)}<h2>${name}</h2><p>${desc}</p></div><div class="offices">${members.map(officeTile).join('')}</div></section>`
      }).join(''):`<div class="notice"><p>当前分类下没有相符的机构或席位。</p><button class="button ghost" id="reset">查看全部机构</button></div>`);
    const reset=list.querySelector('#reset');
    if(reset) reset.onclick=()=>{group='all';query='';directory();main.querySelector('input').focus()};
  }
  function office(o){
    document.title=o.name+' | 伊顿议会';
    const gr=E.group(o.group);
    main.innerHTML=`<div class="wrap folio">
     ${crumb('offices','机构名录')}
     <div class="folio-head"><div class="grand-seal">${emblem(o.id)}</div><div><div class="eyebrow">${gr[1]}　/　${o.label}</div><h1>${o.name}</h1><p>${o.duty}</p></div></div>
     <div class="columns"><article class="copy">
      ${line(o.id==='speaker'?'职权':o.group==='former'?'专案职责':'职能')}<p>${o.intro}</p>
      ${line('办理范围')}<p>${o.scope}</p>
      ${line('有关记录')}<p>${o.example}</p>
      ${o.id==='traffic'?'<div id="grain-transfer"></div>':''}
      <div class="also">${line('关联机构与席位')}<div class="office-links">${o.related.map(officeLink).join('')}</div></div>
     </article>
     <aside class="sidelinks">
      ${o.id==='space'?'<img class="detail-image" src="/eden-archive/gov/space/plates/keres.webp" alt="克瑞斯地表示意"><p class="caption">外缘双行星　/　克瑞斯地表示意</p>':`<img class="detail-image" src="${image(o.art)}" alt="${E.artTitle(o.art)}">
      <p class="caption">${E.artTitle(o.art)}</p>`}
      ${o.records.map(id=>link(caseURL(id),record(id).name,'议事档案')).join('')}
      ${o.id==='post'?link('/eden-archive/gov/post/','收寄、查件与邮局网点','伊顿邮政局'):''}
      ${o.id==='bank'?link('/eden-archive/gov/bank/','公众银行与企业银行','伊顿中央银行')+link('/eden-archive/gov/bank/#finance/audit','经营与审计资料','金融信息'):''}
      ${o.id==='interior'?link('/eden-archive/gov/services/','居民登记、票证申领与求助','伊顿居民服务网'):''}
      ${o.id==='corner'?link('/eden-archive/gov/services/#apply/seat','街角议事旁听票','居民服务'):''}
      ${o.id==='library'?link('/eden-archive/gov/services/#apply/reader','申领公共图书馆借阅证','居民服务'):''}
      ${o.id==='port'?link('/eden-archive/gov/services/#apply/harbor','申领新港访客通行证','居民服务'):''}
      ${o.id==='station'?link('/eden-archive/gov/services/#apply/field','试验站参观票','居民服务'):''}
      ${o.id==='education'?link('/eden-archive/gov/services/#apply/class','铁岭夜校听课票','居民服务'):''}
      ${o.id==='traffic'?link('/eden-archive/gov/transport/','列车时刻与乘车凭证','伊顿公共交通网'):''}
      ${o.id==='space'?link('/eden-archive/gov/space/','新太阳系天体名录与星历','伊顿太空探索总局')+link('/eden-archive/gov/space/#history','伊顿天文观测沿革','观测志'):''}
      ${o.book?link(bookURL(o.book,o.chapter),'《'+E.book(o.book).name+'》','关联选读 · 伊顿图书馆'):''}
     </aside></div></div>`;
    if(o.id==='traffic')E.transfer(main.querySelector('#grain-transfer'));
  }
  function officeLink(id){
    return `<a class="office-link" href="#office/${id}">${emblem(id)}<span>${org(id).name}</span>${icon('go')}</a>`;
  }
  function heading(title,note,num){
    return `<div class="section-head"><div class="eyebrow"><i></i>EDEN PARLIAMENT　/　${num}</div><h1>${title}</h1><p>${note}</p></div>`
  }
  function records(){
    document.title='议事档案 | 伊顿议会';
    main.innerHTML=`<div class="wrap folio record-index">
      ${heading('议事档案','按案查阅审议经过、授权范围与后续记录。未另注纪元的年份均为伊顿纪元。','02')}
      ${E.records.map((r,i)=>`<a class="record-row" href="#record/${r.id}" style="--i:${i}">
      <img src="${image(r.art,true)}" alt=""><div><span class="eyebrow">${r.kind}</span><h2>${r.name}</h2><p>${r.lead}</p></div>
      <span class="year">${r.year}</span>${icon('go')}</a>`).join('')}</div>`;
  }
  function stormMandates(){
    return `<section class="mandates" aria-label="救灾与重建授权分期">
      <h2>救灾与重建的交接</h2>
      <p>伊顿纪元53年7月，首批工程开始实施时，救灾委员会的一百二十日授权尚未届满。应急转运与五年建设分属两项授权。</p>
      <div class="grant-chart">
        <span>53年6月9日起</span><span>同年7月起</span><span>救灾授权期满后</span>
        <a href="${orgURL('relief')}">东海岸风暴救灾委员会 ${icon('go')}<small>救灾授权　/　120 日</small></a>
        <a href="${orgURL('works')}">国家建设委员会 ${icon('go')}<small>第 53-7 号特别法案　/　五年</small></a>
      </div>
      <small class="phase-note">斜纹标示两项授权同时生效的时段。各栏按阶段排列。</small>
    </section>`;
  }
  function caseFile(r){
    document.title=r.name+' | 议事档案 · 伊顿议会';
    const next=E.records[(E.records.indexOf(r)+1)%E.records.length];
    main.innerHTML=`<div class="wrap folio record">
      ${crumb('records','议事档案')}
      <div class="eyebrow">${r.kind}　 /　 ${r.id==='charter'?'复苏纪元28年起':'伊顿纪元 '+r.year+' 年'}</div>
      <h1>${r.name}</h1><p class="deck">${r.lead}</p>
      <div class="columns"><article class="copy">
      <ol class="dates">${r.steps.map(([name,body],i)=>`<li style="--i:${i}"><h2>${name}</h2><p>${body}</p></li>`).join('')}</ol>
      ${r.id==='storm'?stormMandates():''}
      <div class="finding">${line('归档意见')}<p>${r.result}</p></div></article>
      <aside class="sidelinks"><img class="detail-image" src="${image(r.art)}" alt="${E.artTitle(r.art)}"><p class="caption">${E.artTitle(r.art)}</p>
       ${r.id==='rail'?link('/eden-archive/gov/transport/#map','环山铁路运行图','伊顿公共交通网'):''}
       ${link(bookURL(r.book),'《'+E.book(r.book).name+'》','图书馆 · '+E.book(r.book).edition)}
       ${link(E.entryURL(r.entry),E.entryName(r.entry),'文明档案馆 · 专题')}
       ${r.id==='storm'?link('/eden-archive/gov/library/#passage/shores/4/'+encodeURIComponent('高音喇叭'),'听见镇名','《水不等人》　/　第四节')+link(E.entryURL('tide'),'潮位与滩面水线','自然档案　/　风暴增水'):''}
       <h2>相关机构与席位</h2>${E.relatedOrgs(r.id).map(o=>officeLink(o.id)).join('')}
      </aside></div>
      ${r.id==='cities'?E.townIndex():''}
      <div class="next-record">${link(caseURL(next.id),next.name,'下一件议事档案')}</div></div>`;
  }
  const procedures=[
    ['常规议案','地区议题与长期拨款','rail',[
      ['提出事项','聚落将需跨地区办理的事项交由代表或相关机关汇总。涉及工程的，附选址、运量和物资需求。','corner'],
      ['分项核对','执行委员会各席按职责会商。专业机构提交调查资料，标明既有工程和待批准部分。','executive'],
      ['审议与表决','议员在表决前取得相关资料。议会审议法律、预算和重大项目，可以要求修订或重新提交。','house'],
      ['执行与复议','执行单位按决议办理。长期工程如需改变预算，须回到议会审议。环山铁路停工后即经复议续建。','traffic']]],
    ['紧急授权','临时决定与期限','storm',[
      ['灾情汇报','地方首先核实人员和通路，分列已确认情况与失联地区。新增资料按取得日期修订。','interior'],
      ['应急决定','紧急状态下，议长可作临时决定，须在三十日内取得议会追认。议会也可以直接议决设立临时机构。','speaker'],
      ['限定权限','临时机构的任务和期限由授权决定。53年救灾委员会的一百二十日授权与临时决定的三十日追认期限各有适用范围。','relief'],
      ['移交与归档','长期重建另案审议。救灾委员会尚在授权期内时，国家建设委员会已依据第53-7号特别法案开始统筹五年工程。','works']]],
    ['勘测交存','观测资料与通道评估','pass',[
      ['确定范围','委托方列明出发地、拟查明的地形条件与目标地区，测绘人员携工作图入野。','survey'],
      ['现场记录','制图师将实地经过的路线、远望所见和待核实的地形分别标明。无法确认季节通行条件时，保留疑问。','survey'],
      ['副本分送','地理信息局接收工作图，保留原始注记，将副本分别交测绘、地质和交通部门。','geo'],
      ['另案审议','一次徒步穿越的记录不构成开工许可。拟作运输通道时，仍需评估地质风险、工期与预算。','traffic']]]
  ];
  function procedure(i=0){
    document.title='职权与程序 | 伊顿议会';
    main.innerHTML=`<div class="wrap folio procedure">
      ${heading('职权与程序','从地方提出事项到议会留档，按办理类型查阅各阶段的责任主体。','03')}
      <div class="switchboard"><div class="modes">
      ${procedures.map(([title,note],n)=>`<button data-mode="${n}" aria-pressed="${n===i}"><small>${pad(n+1)}</small><span>${title}<em>${note}</em></span>${icon('arrow')}</button>`).join('')}
      </div><div class="stages"></div></div></div>`;
    const stages=main.querySelector('.stages'),buttons=main.querySelectorAll('[data-mode]');
    function draw(n){
      const [,,id,steps]=procedures[n];
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===n)));
      stages.innerHTML=`<ol class="dates">${steps.map(([label,txt,key],i)=>`<li style="--i:${i}"><h2>${label}</h2><p>${txt}</p>${officeLink(key)}</li>`).join('')}</ol>${link(caseURL(id),record(id).name,'查阅实例')}`;
    }
    buttons.forEach((b,n)=>b.onclick=()=>{window.edsPanel?.(stages,b);draw(n)});draw(i);
  }
  let previous='',previousKey='';
  history.scrollRestoration='manual';
  function route(){
    const [page='offices',key]=location.hash.slice(1).split('/').filter(Boolean);
    const enter=previous==='offices'&&page==='office'||previous==='records'&&page==='record';
    if(enter)offsets[previous]=scrollY;
    const restore=previous==='office'&&page==='offices'||previous==='record'&&page==='records';
    const ref=restore?previous:page,id=CSS.escape((restore?previousKey:key)||'');
    const pair=ref==='office'?['.office-tile[href="#office/'+id+'"] img','.grand-seal img']:
      ['.record-row[href="#record/'+id+'"] img','.sidelinks .detail-image'];
    previous=page;previousKey=key;
    E.change(()=>{
      E.tab(page==='record'?'records':page==='office'?'offices':page);
      if(page==='office'&&org(key))office(org(key));
      else if(page==='record'&&record(key))caseFile(record(key));
      else if(page==='records')records();
      else if(page==='procedure')procedure();
      else if(page==='offices')directory();
      else main.innerHTML='<div class="notice"><p>未找到该项公开记录。</p><a class="button" href="#offices">返回机构名录</a></div>';
    },'view',{restore,y:restore?offsets[page]:0,pair:restore?pair.reverse():enter?pair:null});
  }
  window.addEventListener('hashchange',route);route();
})();
