(()=>{
 'use strict';
 const {cities,makers,all,goods,shops,get,shop,price,categories}=Book;
 const {pad,svg,img,ink,sign,stamp,picAlt,poster,adLine}=Press;
 const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>Array.from(p.querySelectorAll(s));
 const main=$('main'),head=$('header'),foot=$('footer'),dialog=$('dialog'),toast=$('.toast'),quiet=matchMedia('(prefers-reduced-motion:reduce)');
 const id=location.pathname.split('/').filter(Boolean)[2],brand=all.includes(id)?makers[id]:null;
 const tabs=[['window','本期橱窗'],['signs','商号名录'],['streets','沿街门店'],['prices','商品价目'],['ads','招贴画']];
 const fold='lineside.clips.105',esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 let page='',clipList=retrieve(),timer,closeTimer,curtain,scene=0;
 const idxLink=(path,name,arrow='go')=>`<a class="index-link" href="${path}">${name}${svg(arrow)}</a>`;
 const slug=k=>'/eden-archive/commerce/'+k+'/';
 const flags=()=>`<span aria-hidden="true" class="bands"></span>`;
 const serial=n=>`<b class="serial">${pad(n)}　/　105</b>`;
 const clipCount=()=>Object.keys(clipList).length;
 const clipName=(key)=>key.startsWith('poster:')?'这张招贴':get(key)?.name||'这件货品';
 function retrieve(){
   try{
     const saved=JSON.parse(localStorage.getItem(fold)||'{}');
     return Object.fromEntries(Object.entries(saved).filter(([key,v])=>Number.isInteger(v)&&v>=1&&v<=99&&(get(key)||key.startsWith('poster:')&&all.includes(key.slice(7)))));
   }catch{return {}}
 }
 function alert(text){
    clearTimeout(timer);toast.textContent=text;toast.hidden=false;
    if(dialog.open)dialog.append(toast);else document.body.append(toast);
    timer=setTimeout(()=>{toast.hidden=true},2300);
 }
 function updateClips(k,v){
   if(v===0)delete clipList[k];else clipList[k]=Math.min(99,Math.max(1,v));
   let stored=true;
   try{localStorage.setItem(fold,JSON.stringify(clipList))}catch{stored=false}
   $('.count').textContent=pad(clipCount());
   for(const el of $$('[data-keep]')){
      const isOn=!!clipList[el.dataset.keep];
      el.setAttribute('aria-pressed',isOn);
      el.innerHTML=svg('clip',isOn)+'<span>'+(isOn?'已剪存':'剪存')+'</span>';
   }
   if(page==='book')notebook();
   if(!stored)alert('本机存储不可用，本次剪存仅在当前页保留。');
   return stored;
 }
 function keep(k){
    const on=!!clipList[k];
    return `<button class="keep" data-keep="${k}" aria-pressed="${on}" aria-label="剪存${clipName(k)}">${svg('clip',on)}<span>${on?'已剪存':'剪存'}</span></button>`;
 }
 function mast(){
    const book=`<a class="clip-link" href="/eden-archive/commerce/#book" aria-label="剪存夹">${svg('clip')}<span>剪存夹</span><b class="count">${pad(clipCount())}</b></a>`;
    if(brand){
       document.body.dataset.brand=id;
       document.body.style.cssText=ink(id);
       $('link[rel=icon]').href='/eden-archive/commerce/'+id+'.svg';
       $('meta[name=theme-color]').content=brand.tone;
       document.title=brand.name+'　|　'+brand.sector+'　·　'+brand.city;
       head.innerHTML=`<a href="${slug(id)}" class="nameplate">${sign(id)}<span>${brand.name}<small>${brand.en}</small></span></a>
       <nav aria-label="商号栏目"><a href="#goods">${brand.goodsTitle}</a><a href="#visit">${brand.visitTitle}</a><button data-bill="${id}">当季招贴</button></nav>
       <div class="rail-end">${book}<a class="directory" href="/eden-archive/commerce/#signs">沿线商号 ${svg('go')}</a></div>`;
       foot.innerHTML=`<div>${stamp(id)}<span><b>${brand.name}</b><small>${brand.city}　 /　 ${brand.en}</small></span></div>${idxLink('/eden-archive/commerce/#signs','商号名录')+idxLink('/eden-archive/commerce/#prices','联合价目')}`;
    }else{
       head.innerHTML=`<a href="#window" class="nameplate">${sign('mark')}<span>沿线商号<small>LINESIDE</small></span></a>
         <nav aria-label="沿线商号">${tabs.map(([k,n])=>`<a href="#${k}">${n}</a>`).join('')}</nav>${book}`;
       foot.innerHTML=`<div>${sign('mark')}<span><b>沿线商号</b><small>伊顿纪元 105 年　/　秋季册</small></span></div>${idxLink('#signs','商号名录')+idxLink('#streets','沿街门店')+idxLink('#prices','商品价目')}`;
    }
 }
 function dialogBox(title,content,kind=''){
    clearTimeout(closeTimer);document.body.append(toast);toast.hidden=true;
    dialog.className=kind;
    dialog.innerHTML=`<div class="handle"><b id="dialogtitle">${title}</b><button data-dismiss aria-label="关闭">${svg('close')}</button></div><div class="inside">${content}</div>`;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    $('[data-dismiss]',dialog).focus({preventScroll:true});
 }
 function close(){
    if(!dialog.open)return;
    const finish=()=>{dialog.close();dialog.classList.remove('closing')};
    clearTimeout(closeTimer);
    if(quiet.matches)finish();
    else{dialog.classList.add('closing');closeTimer=setTimeout(finish,210)}
 }
 const money=g=>price(g.price);
 function product(g,ref=''){
   return `<button class="product" data-item="${g.id}" data-ref="${ref}" style="${ink(g.brand)}">${sign(g.brand)}
      <span class="product-name">${g.name}<small>${makers[g.brand].name}</small></span><span class="measure">${g.size}</span><b class="value">${money(g)}</b>${svg('go')}</button>`;
 }
 function counter(s,ref=''){
   return `<button class="counter" data-place="${s.id}" data-ref="${ref}"><span><strong>${s.city}　·　${s.name}</strong><small>${s.address}</small></span><b>${s.hours}</b>${svg('go')}</button>`;
 }
 function actions(ref){
    return ref?`<button class="back" data-return="${ref}">${svg('prev')} 返回${shop(ref)?'门店':'货品'}</button>`:'';
 }
 const packArt={cup:'hall',wrap:'window',bottle:'gorge',glass:'gorge',six:'window',beans:'silo',bread:'silo',oat:'field',tea:'field',veg:'field',fish:'breakwater',bag:'weave',bike:'carrier',weigh:'qin',keep:'qin',tractor:'works',overhaul:'machine',coaster:'yard'};
 const packLabel={hall:'正厅的日用柜',window:'南廊橱窗',silo:'九仓矿工豆与薄饼',field:'穗河农社的茶、菜与麦袋',machine:'干线牵引机车'};
 function depositNote(g){
    if(!['bottle','six'].includes(g.id))return '';
    const saving=g.id==='six'?'整箱省 '+price(Book.crateSaving)+'　/　':'';
    const refund=price(Book.deposit*(g.id==='six'?6:1));
    return `<p class="deposit-note"><span>${saving}含瓶押 <span class="s-credit">${refund}</span></span><a href="/eden-archive/commerce/gorge/#returns">找收瓶点 ${svg('go')}</a></p>`;
 }
 function itemPage(g,ref){
    if(!g)return;
    const k=g.brand,b=makers[k];
    dialogBox(b.name+'　/　'+b.city,`<div class="goods-info" style="${ink(k)}">
      ${actions(ref)}
      ${packArt[g.id]?`<div class="pack-pic pack-${packArt[g.id]}">${img(packArt[g.id],packLabel[packArt[g.id]]||picAlt[packArt[g.id]]||g.name,true)}</div>`:''}
      <div class="product-top"><div>${sign(k)}<div><h2>${g.name}</h2><span>${g.size}</span></div></div>
      <strong>${money(g)}</strong></div><p>${g.info}</p>${depositNote(g)}
      <div class="endline">${keep(g.id)}${k===id?'<button class="back-store" data-dismiss>返回店内</button>':idxLink(slug(k),b.name)}</div>
      <h3>${k==='yard'||k==='forge'||k==='qin'?'办理地点':'供应门店'}</h3>
      ${g.shops.map(n=>counter(shop(n),g.id)).join('')}</div>`,'goods-dialog');
 }
 function placePage(s,ref){
    if(!s)return;
    const list=goods.filter(g=>g.shops.includes(s.id));
    dialogBox(s.city+'　/　'+s.name,`${actions(ref)}
     <div class="shopphoto">${img(s.image,s.name,true)}</div>
     <div class="shop-caption"><div><h2>${s.name}</h2><span>${s.address}</span></div><b>${s.hours}</b></div>
     <p>${s.info}</p><div class="endline">${idxLink(slug(s.brand),makers[s.brand].name)}<span>本处价目　/　${pad(list.length)}</span></div>
     <div class="products full">${list.map(g=>product(g,s.id)).join('')}</div>`,'store-dialog');
 }
 function billPage(k){
    const b=makers[k];
    dialogBox(b.name+'　/　秋季招贴',`<div class="printbill">${poster(k)}</div><div class="bill-actions">${keep('poster:'+k)}<button data-print>${svg('print')} 印一张</button>${brand?'':idxLink(slug(k),'进店')}</div>`,'ad-dialog');
 }
 function shopCard(s){
   return `<article class="shop-card unit"><button data-place="${s.id}"><div class="clip-photo">${img(s.image,s.name)}<b>${s.city}</b></div>
    <div class="ribbon"><h3>${s.name}</h3>${svg('go')}</div><p>${s.address}</p><strong>${s.hours}</strong></button></article>`;
 }
 function brandCard(k){
    const b=makers[k];
    return `<a class="signcard unit" href="${slug(k)}" style="${ink(k)}">
      <div class="seal">${sign(k)}<b>${b.short}</b><small>${b.en}</small></div>
      <div class="label"><div><h3>${b.name}</h3><small>${b.city}　/　${b.sector}</small></div>${svg('go')}</div></a>`;
 }
 function lead(title,aside='',kicker=''){
   return `<div class="lead"><h2>${flags()}${title}${kicker?'<small>'+kicker+'</small>':''}</h2>${aside}</div>`;
 }
 function feature(k){
   const b=makers[k];
   return `<div class="fold" style="${ink(k)}">
     <div class="window-copy">
       <div class="issue">${flags()}<span>${b.city}　/　${b.sector}</span></div>
       <div class="feature-name"><div class="feature-sign">${sign(k)}<span>${b.en}</span></div>
         <h1 class="${b.name.length>5?'long':''}">${b.name}</h1>
         <p>${b.tag}</p></div>
       <div class="cta"><a class="solid" href="${slug(k)}">${b.cta} ${svg('next')}</a><button data-bill="${k}">看招贴 ${svg('go')}</button></div>
     </div>
     <a class="hero-photo" href="${slug(k)}" aria-label="进入${b.name}">${img(b.photo,picAlt[b.photo],true)}</a>
    </div>`;
 }
 function exhibition(){
   const series=['store','gorge','silo','ridge','loom','field','reef','qin','forge','yard'];
   main.innerHTML=`<section class="display" aria-label="本期橱窗">
     <div class="active-art" aria-live="polite"></div>
     <div class="camera">
       <span class="date">伊顿纪元 105 年　·　秋季册</span>
       <div class="steps">${series.map((k,i)=>`<button data-go="${i}" aria-label="${makers[k].name}"></button>`).join('')}</div>
       <div class="controls"><button aria-label="上一家" data-dir="-1">${svg('prev')}</button><div class="fraction"></div><button aria-label="下一家" data-dir="1">${svg('next')}</button></div>
     </div>
    </section>
    <section class="inset front-shops">${lead('六城招牌',idxLink('#signs','全部商号'),'TRADE MARKS')}
     <div class="front-signs">${['gorge','silo','reef','loom','ridge','field'].map(k=>brandCard(k)).join('')}</div>
    </section>
    <div class="street-preview">
     <a class="hall clip-photo" href="/eden-archive/commerce/store/#visit">${img('hall','站前百货的钟下柜台')}</a>
     <div><div class="issue">${flags()}登陆城　/　南廊</div><h2>大钟底下见</h2>
      <p>从车站出来，顺着南廊一直走。试背一只双线挎包，挑好两块热饼，让我们替你把明早的行装备齐。</p>
      <a class="solid" href="/eden-archive/commerce/store/">逛站前百货 ${svg('next')}</a>
     </div></div>
    <section class="inset front-list">${lead('今期货价',idxLink('#prices','全部价目'),'PRICE LIST')}
     <div class="products">${['bottle','beans','oat','fish','bag','bike'].map(k=>product(get(k))).join('')}</div></section>`;
   let start;
   const frame=$('.active-art');
   function flip(n,dir=1){
     scene=(n+series.length)%series.length;
     const k=series[scene];
     // 快速连翻时，先清掉上次退场的纸页，只让当前页参与下一次过渡。
     frame.querySelectorAll('.leaving').forEach(x=>x.remove());
     const old=$('.fold:not(.leaving)',frame);
     if(old&&quiet.matches)old.remove();
     else if(old){
       old.inert=true;old.classList.add('leaving');old.setAttribute('aria-hidden','true');
       setTimeout(()=>old.remove(),690);
     }
     frame.insertAdjacentHTML('beforeend',feature(k));
     frame.style.setProperty('--dir',dir);
     $$('.steps button').forEach((b,i)=>b.setAttribute('aria-pressed',scene===i));
     $('.fraction').innerHTML=`<b>${pad(scene+1)}</b> / ${pad(series.length)}`;
   }
   $('.camera').onclick=e=>{
     const b=e.target.closest('button');if(!b)return;
     if(b.dataset.dir){const offset=+b.dataset.dir;flip(scene+offset,offset)}
     else if(scene!==+b.dataset.go)flip(+b.dataset.go,+b.dataset.go<scene?-1:1);
   };
   frame.ontouchstart=e=>start=[e.touches[0].clientX,e.touches[0].clientY];
   frame.ontouchend=e=>{
      if(!start||!e.changedTouches.length)return;
      const x=start[0]-e.changedTouches[0].clientX,y=start[1]-e.changedTouches[0].clientY;
      if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*1.6){const d=Math.sign(x);flip(scene+d,d)}
      start=null;
   };
   flip(scene);
 }
 function title(h,small,side=''){
   return `<div class="pagehead"><div><div class="issue">${flags()}${small}</div><h1>${h}</h1></div>${side}</div>`;
 }
 const toolbar=(placeholder,more='')=>`<div class="toolbar">
   <label class="lookup">${svg('search')}<input type="search" maxlength="60" aria-label="${placeholder}" placeholder="${placeholder}"></label>
   ${more}<span role="status" class="result-count"></span>
   </div>`;
 const choose=(name,empty,values)=>`<label class="choice"><select aria-label="${empty}" name="${name}"><option value="">${empty}</option>${values.map(s=>`<option>${s}</option>`).join('')}</select>${svg('down')}</label>`;
 const clearLine=()=>`<div class="nohits"><p>没有找到相符的条目</p><button class="solid" data-clear>清除筛选 ${svg('close')}</button></div>`;
 function filterPage(type){
   const prices=type==='prices',signs=type==='signs',streets=type==='streets';
   const info=prices?['商品价目','PRICES　/　秋季','查品名、商号或规格']:signs?['商号名录','MERCHANTS　/　六城','查商号或出品']:['沿街门店','SHOPFRONTS　/　六城','查店名、地址或货品'];
   const place=prices?'供货城市':signs?'商号所在地':'全部城市';
   main.innerHTML=`<section class="inset page-content">${title(info[0],info[1],prices?`<button class="outlined print" data-print>${svg('print')} 印价目表</button>`:serial(type==='streets'?3:2))}
   ${toolbar(info[2],choose('city',place,cities)+(streets?'':choose('category','全部行业',categories))+(prices?choose('sort','按商号排列',['价格从低到高','价格从高到低']):''))}
   <p class="filterprint"></p>
   <div class="shelf ${prices?'products':signs?'signs':'fronts'}"></div>
   ${prices?'<p class="postscript">伊顿纪元 105 年秋季册　·　到店按牌价挑货。秦记按车次与仓格计费，牵引车与船舶按需核价。</p>':''}</section>`;
   const input=$('input'),town=$('[name=city]'),cat=$('[name=category]'),sort=$('[name=sort]');
   const list=$('.shelf');
   function match(text,q){
     const a=text.toLocaleLowerCase();
     return q.split(/\s+/).filter(Boolean).every(word=>{
       let pos=0;for(const c of word){pos=a.indexOf(c,pos);if(pos<0)return false;pos++}return true;
     });
   }
   const textOf=g=>[g.name,g.size,g.info,makers[g.brand].short,makers[g.brand].name].join(' ');
   function run(){
     const city=town.value,category=cat?.value,q=input.value.trim().toLocaleLowerCase(),kindOk=k=>!category||makers[k].category===category;
     let items;
     if(signs){
        items=all.filter(k=>{
          const b=makers[k],desc=[b.name,b.short,b.city,b.en,b.ad,b.spot,b.sector,b.category,...goods.filter(g=>g.brand===k).map(g=>g.name)].join(' ');
          return (!city||b.city===city)&&kindOk(k)&&match(desc,q);
        });
        list.innerHTML=items.map(k=>brandCard(k)).join('');
     }else if(streets){
        items=shops.filter(s=>{
           const txt=[s.name,s.address,s.info,s.city,makers[s.brand].name,...goods.filter(g=>g.shops.includes(s.id)).map(textOf)].join(' ');
           return (!city||s.city===city)&&match(txt,q);
        });
        list.innerHTML=items.map(s=>shopCard(s)).join('');
     }else{
        items=goods.filter(g=>kindOk(g.brand)&&(!city||g.shops.some(id=>shop(id).city===city))&&match(textOf(g),q));
        if(sort.selectedIndex)items.sort((a,b)=>a.price===null?b.price===null?0:1:b.price===null?-1:(a.price-b.price)*(sort.selectedIndex===1?1:-1));
        list.innerHTML=items.map(g=>product(g)).join('');
     }
     $('.result-count').textContent=pad(items.length)+' '+(prices?'项':signs?'家':'处');
     $('.filterprint').textContent=[city,category,q].filter(Boolean).join('　/　');
     if(!items.length)list.innerHTML=clearLine();
   }
   $('.toolbar').oninput=run;
   list.onclick=e=>{if(e.target.closest('[data-clear]')){$$('.toolbar select,.toolbar input').forEach(el=>el.value='');run();input.focus()}};
   run();
 }
 function posterShelf(){
   main.innerHTML=`<section class="inset page-content">${title('秋季招贴','SHOP POSTERS　/　105 年',idxLink('/eden-archive/commerce/#book','剪存夹'))}
     <div class="bills">${all.map(k=>`<div class="bill-card unit"><button class="tear" data-bill="${k}" aria-label="展开${makers[k].name}招贴">${poster(k)}</button>
       <div class="endline">${idxLink(slug(k),makers[k].name)}${keep('poster:'+k)}</div></div>`).join('')}</div></section>`;
 }
 function notebook(){
    const entries=Object.keys(clipList),papers=entries.filter(i=>i.startsWith('poster:')).map(i=>i.slice(7)),items=entries.map(get).filter(Boolean);
    const sums=items.reduce((a,g)=>a+(g.price||0)*clipList[g.id],0);
    main.innerHTML=`<section class="inset page-content notebook">${title('剪存夹','MY CLIPPINGS　/　秋季册',items.length?`<button class="outlined print" data-print>${svg('print')} 印清单</button>`:'')}
    ${entries.length?'':`<div class="nohits"><p>可以剪下价签和招贴，留在这里。</p><a class="solid" href="#prices">逛价目表 ${svg('next')}</a></div>`}
    ${!items.length?'':`<div class="note-list">${items.map(g=>{
      const n=clipList[g.id];
      return `<div class="entry"><button class="slip" data-item="${g.id}">${sign(g.brand)}<span>${g.name}<small>${g.size}　/　${price(g.price)}</small></span></button>
       <div class="math">${g.price===null?'洽订':`<button data-dec="${g.id}" aria-label="减少${g.name}" ${n<=1?'disabled':''}>${svg('minus')}</button><b>${n}</b><button data-inc="${g.id}" aria-label="增加${g.name}" ${n>=99?'disabled':''}>${svg('add')}</button>`}</div>
       <strong>${g.price===null?'面议':price(g.price*n)}</strong><button data-delete="${g.id}" aria-label="移除${g.name}">${svg('close')}</button></div>`;
    }).join('')}</div><div class="total"><span>合计${items.some(g=>g.price===null)?'　·　面议项目除外':''}</span><b>${price(sums)}</b></div>`}
    ${!papers.length?'':lead('剪存招贴',idxLink('#ads','看全部招贴'))+`<div class="bills">${papers.map(k=>`<div class="bill-card"><button class="tear" data-bill="${k}" aria-label="展开${makers[k].name}招贴">${poster(k)}</button><div class="endline">${idxLink(slug(k),makers[k].name)}${keep('poster:'+k)}</div></div>`).join('')}</div>`}
    <p class="postscript">剪存内容保留在本机当前浏览器内。金额按本册牌价合计，供到店选购时参考。</p></section>`;
 }
 function returns(){
    return `<section class="bottle-return" id="returns">
      <div class="return-note"><h3>空瓶带回来，<wbr>下一瓶少掏一点。</h3>
       <p>瓶价含押，完瓶每只退 <span class="s-credit">${price(Book.deposit)}</span>。西港买的瓶子，登陆城和新港也收。</p>
       <div class="empty-count"><label for="return-qty">带回</label><input type="number" id="return-qty" min="1" max="99" step="1" required value="6" inputmode="numeric">只
        <button data-bottles="1">单瓶</button><button data-bottles="6">一箱</button></div>
       <output for="return-qty" aria-live="polite"></output>
      </div>
      <div class="bottle-depots">${Book.bottleStores.map(id=>{
         const s=shop(id);
         return `<button data-place="${s.id}"><span>${s.city}　${s.name}</span><b>${s.hours}</b>${svg('go')}</button>`;
       }).join('')}</div>
     </section>`;
 }
 function flagship(){
   const k=id,b=brand,fronts=shops.filter(s=>s.brand===k);
   const list=goods.filter(g=>g.brand===k||k==='store'&&g.shops.some(n=>shop(n).brand===k));
   const related=k==='store'?['gorge','silo','loom','ridge']:all.filter(n=>n!==k&&(makers[n].city===b.city||makers[n].category===b.category)).slice(0,3);
   main.innerHTML=`${Showroom.render(k)}
      <section class="story inset"><div class="prose">${sign(k)}<h2>${b.title}</h2>${b.copy.map(p=>`<p>${p}</p>`).join('')}</div>
       <figure><button class="clip-photo" data-photo="${k==='store'?b.photo:b.detail}" aria-label="查看大图">${img(k==='store'?b.photo:b.detail,k==='store'?picAlt.window:b.caption)}</button><figcaption>${k==='store'?'南廊　·　雨夜橱窗里的九仓和峡口':b.caption}</figcaption></figure></section>
      <section class="inset range" id="goods">${lead(k==='store'?'柜台价目':k==='yard'||k==='forge'||k==='qin'?'承办项目':'出品与价目','<span>本季牌价</span>')}
      <div class="products">${list.map(g=>product(g)).join('')}</div><p class="postscript">${b.notice}</p></section>
      <section class="inset visits" id="visit">${lead(b.visitTitle,'<span>伊顿时间</span>')}
      <div class="visit-list">${fronts.map(s=>`<article class="visit"><button class="clip-photo" data-place="${s.id}" aria-label="${s.name}">${img(s.image,s.name)}</button>
        <div><small>${s.city}　/　${s.hours}</small><h3>${s.name}</h3><p>${s.address}</p><p>${s.info}</p>
        <button class="index-link" data-place="${s.id}">门市价目 ${svg('go')}</button></div></article>`).join('')}</div>
      ${k==='gorge'?returns():''}
      </section>
      <aside class="brand-end inset">${lead(k==='store'?'柜上商号':'沿线商号',idxLink('/eden-archive/commerce/#signs','商号名录'))}
       <div class="neighbor">${related.map(n=>`<a href="${slug(n)}">${sign(n)}<span>${makers[n].name}</span>${svg('go')}</a>`).join('')}</div></aside>`;
   Showroom.mount(k);
   const jump=location.hash;
   if(['#goods','#visit','#returns'].includes(jump))requestAnimationFrame(()=>$(jump)?.scrollIntoView({behavior:'instant'}));
 }
 function update(){
    if(brand)return;
    const s=location.hash.slice(1),now=tabs.find(t=>t[0]===s)?.[0]||(s==='book'?s:'window');
    const paint=()=>{
       if(dialog.open){clearTimeout(closeTimer);dialog.close()}
       page=now;
       const name=tabs.find(t=>t[0]===page)?.[1]||'剪存夹';
       document.title=page==='window'?'沿线商号　|　六城秋季册':name+'　|　沿线商号';
       $$('header a').forEach(a=>{if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
       if(page==='window')exhibition();
       else if(page==='ads')posterShelf();
       else if(page==='book')notebook();
       else filterPage(page);
       window.scrollTo({top:0,behavior:'instant'});
       main.focus({preventScroll:true});
    };
    curtain?.skipTransition();
    if(!document.startViewTransition||quiet.matches||!main.firstElementChild)paint();
    else{curtain=document.startViewTransition(paint);curtain.ready.catch(()=>{})}
 }
 document.addEventListener('click',e=>{
    const refund=e.target.closest('.deposit-note a');
    if(refund&&brand&&id==='gorge'){
       dialog.close();requestAnimationFrame(()=>$('#returns')?.scrollIntoView({block:'start'}));
    }
    const target=e.target.closest('button');if(!target)return;
    const a=target.dataset;
    if(a.item)itemPage(get(a.item),a.ref);
    if(a.place)placePage(shop(a.place),a.ref);
    if(a.bill)billPage(a.bill);
    if(a.return){if(shop(a.return))placePage(shop(a.return));else itemPage(get(a.return))}
    if(a.photo&&brand)dialogBox(brand.name,`${img(a.photo,a.photo===brand.photo?picAlt[a.photo]:brand.caption,true)}<p>${a.photo===brand.photo?picAlt[a.photo]:brand.caption}</p>`,'photo-dialog');
    if(a.keep){
       const was=!!clipList[a.keep];
       if(updateClips(a.keep,was?0:1))alert(was?'已从剪存夹移除':'已放入剪存夹');
    }
    if(a.delete)updateClips(a.delete,0);
    if(a.inc||a.dec){
       const k=a.inc||a.dec;
       updateClips(k,clipList[k]+(a.inc?1:-1));
       const next=$('[data-'+(a.inc?'inc':'dec')+'="'+k+'"]');
       if(next&&!next.disabled)next.focus({preventScroll:true});
    }
    if('dismiss' in a)close();
    if('print' in a)print();
 });
 document.addEventListener('keydown',e=>{
    if(page!=='window'||brand||dialog.open||e.altKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    if($('.display').getBoundingClientRect().bottom>120)$('[data-dir="'+(e.key==='ArrowRight'?'1':'-1')+'"]').click();
 });
 dialog.oncancel=e=>{e.preventDefault();close()};
 dialog.onclose=()=>{
    if(dialog.open)return;
    if(dialog.contains(toast)){toast.hidden=true;document.body.append(toast)}
    dialog.replaceChildren();
    dialog.className='';
 };
 dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
 });
 function refresh(){
   clipList=retrieve();$('.count').textContent=pad(clipCount());
   for(const e of $$('[data-keep]')){
     const pressed=!!clipList[e.dataset.keep];e.setAttribute('aria-pressed',pressed);e.innerHTML=svg('clip',pressed)+'<span>'+(pressed?'已剪存':'剪存')+'</span>';
   }
   if(page==='book')notebook();
 }
 window.addEventListener('storage',e=>{if(e.key===fold)refresh()});
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 mast();
 if(brand)flagship();else{update();window.addEventListener('hashchange',update)}
})();

