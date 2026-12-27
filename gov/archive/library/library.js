(() => {
  const E=Eden,{image,esc,icon,pad,books,bookURL,orgURL,caseURL,link}=E;
  const main=document.querySelector('main'),light=document.querySelector('.photo-dialog');
  const allBooks=[...books,...E.references],book=id=>allBooks.find(b=>b.id===id);
  let closeStack=null;
  const nav=[['shelf','馆藏选读'],['rack','馆藏书架'],['search','全文检索'],['desk','我的书架']];
  E.header('library',nav);
  const storeKey='eden.library.v1';
  let saved={};
  try{saved=JSON.parse(localStorage.getItem(storeKey))||{}}catch{}
  let libraryState={
    size:[17,19,21,23,25].includes(saved.size)?saved.size:19, theme:saved.theme==='paper'?'paper':'ink',
    positions:saved.positions||{},marks:saved.marks||{}
  };
  let persistEnabled=true;
  const persist=()=>{try{localStorage.setItem(storeKey,JSON.stringify(libraryState));persistEnabled=true}catch{persistEnabled=false}};
  let current=null,feature=0,filter='全部',lastQ='',shelfY=0,backTo='shelf',previous='',prevBook,shifting=false;
  const recent=b=>libraryState.positions[b.id];
  const valid=(b,n)=>Number.isInteger(n)&&n>=1&&n<=b?.chapters.length;
  // The expanded edition keeps six chapters, but the old 23 paragraph numbers
  // now point to unrelated passages. Only move a known old excerpt, once.
  function alignShoreBookmarks(){
    const b=book('shores');
    if(b?.chapters[0]?.body.length!==78)return;
    const scenes=[
      [['盐坎老码头在',41],['伊顿纪元五十',18],['接着是从陆地',30],['镇上很快就遇',57]],
      [['电话线断了，',0],['九日零时，东',28],['奥萨·穆勒抵',47],['奥萨往回发了',59],['“盐坎已抵达',61]],
      [['新港港务局抢',0],['装货的地方有',31],['那几天，镇上',40]],
      [['第二批救援队',0],['十二日起，盐',11],['“原来他们真',18],['二十日，第一',48]],
      [['六月二十二日',0],['从新港往石滩',21],['水井另列在水',42],['水不等人。',54]],
      [['五十六年，一',0],['“这一次，海',61],['沿海工程档案',63]]
    ];
    for(const a of [recent(b),...Object.values(libraryState.marks).filter(m=>m?.id===b.id)]){
      if(!valid(b,a?.n)||typeof a.snip!=='string')continue;
      const scene=scenes[a.n-1]?.[a.index],body=b.chapters[a.n-1].body;
      const excerpt=i=>body[i]?.replace(/^> /,'').slice(0,54);
      if(!scene||a.snip===excerpt(a.index)||!a.snip.startsWith(scene[0]))continue;
      const index=a.top?0:scene[1];
      if(!body[index])continue;
      delete a.block;delete a.fraction;
      Object.assign(a,{index,offset:0,snip:excerpt(index),percent:Math.round((a.n-1+index/body.length)*100/b.chapters.length)});
    }
  }
  // The earlier public edition of 越冰船 used its own seven-entry sequence.
  // Old reading positions refer to paragraphs of those abridged editions.
  function alignNovels(){
    const iceChapters=[1,4,7,9,12,13,14];
    const passages={
      tracks:[[0,3,9,27],[11,19,62],[0,18,47,59],[2,22,63,64],[13,4,41,30],[28,42,65,66]],
      pass:[[21,48,55],[7,33,51,76],[17,29,66,72],[6,11,34],[9,16,24,41],[5,17,33,43,45],[0,21,30,32],[13,16,19,22,23]],
      ice:[[6,21,64,66,80,100],[3,24,33,34,63,92],[12,15,34,40,41,46,48,58,66],[1,13,73,111],[0,6,42,62,68],[15,16,22,25,28,29],[0,7,10,12,17]]
    };
    let changed=false;
    function align(id,a){
      const b=book(id);
      if(!b?.novel||a?.fulltext||!valid(b,a?.n))return;
      const n=id==='ice'?iceChapters[a.n-1]||a.n:a.n;
      const body=b.chapters[n-1]?.body;
      if(!body?.length)return;
      const excerpt=i=>body[i]?.replace(/^> /,'').slice(0,54);
      const sample=(a.snip||'').replace('地球仪','地理球仪');
      const exact=sample?(excerpt(a.index)===sample?a.index:body.findIndex((_,i)=>excerpt(i)===sample)):-1;
      const index=a.top?0:exact>=0?exact:passages[id]?.[a.n-1]?.[a.index]??a.index;
      if(!body[index])return;
      delete a.block;delete a.fraction;
      const offset=exact>=0&&a.offset>=0&&a.offset<=1?a.offset:0;
      Object.assign(a,{n,index,offset,fulltext:1,snip:excerpt(index),percent:Math.round((n-1+index/body.length)*100/b.chapters.length)});
      changed=true;
    }
    for(const [id,a] of Object.entries(libraryState.positions))align(id,a);
    // Build a separate map because old and new chapter numbers overlap.
    const marks={};
    for(const [key,a] of Object.entries(libraryState.marks)){
      align(a?.id,a);
      marks[a?.fulltext?a.id+'/'+a.n:key]=a;
    }
    if(changed){libraryState.marks=marks;persist()}
  }
  const desc=b=>`${b.type}　/　${b.edition}`;
  const cite=b=>`<span class="approval">${icon('check')}议会核录</span>`;
  const back=(to,title)=>`<a class="backline" href="#${to}">${icon('back')}${title}</a>`;
  const lengthText=b=>b.chars>=10000?(b.chars/10000).toFixed(1)+' 万字':Math.round(b.chars/10)*10+' 字';
  const start=b=>recent(b)&&valid(b,recent(b).n)?'#resume/'+b.id:'#read/'+b.id+'/1';
  const readLink=b=>b.unavailable?'<span class="unavailable">暂未取得正文</span>':`<a class="button" href="${start(b)}">${recent(b)?'继续阅读':'开始阅读'}${icon('arrow')}</a>`;
  const bookLink=(b,label='目录与版本')=>`<a class="quiet-link" href="#book/${b.id}">${label} ${icon('go')}</a>`;
  const button=(label,action,symbol)=>`<button type="button" data-action="${action}" title="${label}" aria-label="${label}">${icon(symbol)}</button>`;
  function hero(index){
    const b=books[index];
    return `<div class="story-photo"><img fetchpriority="high" src="${image(b.cover)}" alt="${E.artTitle(b.cover)}"></div>
      <div class="feature-copy">
        <div class="featured-line"><span>本馆选读</span><i></i><span class="num">${pad(index+1)} / ${pad(books.length)}</span></div>
        <h1 class="${b.name.length>6?'long':''}">${b.name}</h1>
        <p class="byline">${b.by}<span></span>${b.edition}</p>
        <p class="lede">${b.desc}</p>
        <div class="actions">${readLink(b)}${bookLink(b)}</div>
      </div>
      <div class="feature-info"><p>${[68,69].includes(b.cover)?'插图复原　/　':''}${E.artTitle(b.cover).replace('航行复原','航行')}</p></div>`;
  }
  const shelfRoute=()=>filter==='小说'?'shelf/novels':'shelf';
  const extent=b=>b.id==='ice'?'十二章、尾声及附录':b.id==='pass'?'七节及后记':b.chapters.length+' 节';
  function revealShelf(){
    const shelf=main.querySelector('.shelf');
    if(shelf)window.scrollBy({top:shelf.getBoundingClientRect().top-document.querySelector('header').getBoundingClientRect().bottom,behavior:'instant'});
  }
  function shelf(scrollToBooks){
    main.innerHTML=`<section class="lib-feature wrap" aria-label="本馆选读">
      <div class="feature-pane" aria-live="polite">${hero(feature)}</div>
      <div class="feature-rail">
       ${button('上一本','prev-feature','back')}
       <div class="book-ticks">${books.map((b,i)=>`<button type="button" aria-label="选读${b.name}" aria-pressed="${feature===i}" data-book="${i}"><i></i></button>`).join('')}</div>
       ${button('下一本','next-feature','arrow')}
      </div></section>
      <section class="wrap shelf">
      <div class="shelf-head"><div><span class="eyebrow">PUBLIC COLLECTION</span><h2>馆藏目录</h2></div>
       <div class="shelf-tabs" role="group" aria-label="按类别浏览">${['全部','小说','探险','建设','图志'].map(s=>`<button data-section="${s}" aria-pressed="${filter===s}">${s}</button>`).join('')}</div>
       <a href="#search" class="shelf-search" aria-label="查书名、作者或原文">${icon('search')}<span>查书名、作者或原文</span></a>
      </div>
      <div class="books"></div>
      <div class="publication"><img src="/eden-archive/gov/archive/parliament.svg" alt=""><div><h3>公共阅览本核录</h3><p>本馆公开版本由议会教育席核录，逐册列明作者、资料来源及选录范围。纪实作品保留作者与口述者的观点，决议内容以议会档案为准。</p></div><a href="${orgURL('education')}">查阅职能 ${icon('go')}</a></div>
      </section>`;
    const draw=()=>{
      const grid=main.querySelector('.books'),novels=filter==='小说';
      document.title=(novels?'小说':'馆藏选读')+' | 伊顿图书馆';
      grid.classList.toggle('novels',novels);
      grid.innerHTML=books.filter(b=>filter==='全部'||(novels?b.novel:b.shelf===filter)).map((b,i)=>tile(b,i,novels)).join('');
      main.querySelectorAll('[data-section]').forEach(btn=>btn.setAttribute('aria-pressed',String(filter===btn.dataset.section)));
    };
    main.querySelector('.shelf-tabs').onclick=e=>{
      const btn=e.target.closest('button');if(!btn||filter===btn.dataset.section)return;
      window.edsPanel?.(main.querySelector('.books'),btn);
      filter=btn.dataset.section;
      history.replaceState(history.state,'','#'+shelfRoute());
      draw();
    };
    main.querySelector('.feature-rail').onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      let next=b.hasAttribute('data-book')?+b.dataset.book:(feature+(b.dataset.action==='prev-feature'?-1:1)+books.length)%books.length;
      if(next===feature)return;
      feature=next;
      main.querySelector('.feature-pane').innerHTML=hero(feature);
      main.querySelectorAll('[data-book]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===feature)));
    };
    draw();
    if(scrollToBooks)requestAnimationFrame(revealShelf);
  }
  function tile(b,i,preview=false){
    const first=preview===true&&b.chapters[0]?.body[0]?.match(/^[^。！？]+[。！？]/)?.[0];
    return `<a href="#book/${b.id}" class="book-tile" style="--i:${i};--volume:${b.accent}">
     <div class="book-image"><img loading="lazy" alt="" src="${image(b.cover,true)}"><span class="book-code">EL　/　${pad(books.indexOf(b)+1)}</span>
     <div class="book-type">${b.type}</div></div>
     <div class="book-title"><h3>${b.name}</h3>${icon('go')}</div>
     <div class="book-details"><span>${b.by}</span><small>${b.novel&&b.chars?'约 '+(b.chars/10000).toFixed(1)+' 万字':extent(b)}</small></div>
     ${first?'<p class="opening">“'+esc(first)+'”</p>':''}
    </a>`;
  }
  function toc(b,active=0){
    return b.chapters.map(({label,name},i)=>`<a href="#read/${b.id}/${i+1}" ${i+1===active?'aria-current="location"':''}><small>${label}</small><span>${name}</span>${active?'':icon('arrow')}</a>`).join('');
  }
  // Section headings alone cannot disambiguate names that recur later in the book.
  const indexes={
    ice:[
      ["铁木兄弟",[[3,"初见约拿","伊莱亚斯·铁木是你什么人"],[6,"堂兄的山路","你堂兄伊莱亚斯"]]],
      ["海图",[[7,"冰崖前的航线","端详着整幅海图"],[14,"读书会上的缩印图","教学缩印海图"]]],
      ["车钟",[[9,"驾驶室","守住车钟和止回销"],[11,"返航日志","强行夺权锁死车钟"],[12,"靠泊","完车"]]],
      ["返航以后",[[13,"听证会","听证会在三天后作出裁定"],[14,"老海员的发言","新港人从来不把海当成路"]]]
    ],
    pass:[
      ["工作图",[[1,"旧图的边界","等高线画到铁木河上游"],[6,"北坡的等高线","第十二页和第十三页工作图"],[8,"底片与照片","十四页纸被送进暗房"]]],
      ["测距仪",[[3,"绝壁东侧","贴在眼眶上顺着绝壁"],[4,"岩缝","测距仪对准那道高处的岩缝"]]],
      ["断层谷",[[4,"谷地走向","第七页工作图的断层谷主线"],[5,"避洪","每一座跨沟涵洞的口径"]]],
      ["归途",[[7,"灰湖镇","跨进灰湖镇西头"],[7,"环线列车","硬邦邦的十四页图册"]]]
    ],
    tracks:[
      ["进站口",[[1,"题字","它刻在进站口的地砖上"],[6,"重回登陆城","花岗岩地砖依旧安静地"]]],
      ["铜头折尺",[[2,"量泥线","铜头折尺量了量泥线"],[6,"量旧轨","贴在钢轨底缘和轨头"]]],
      ["钢轨",[[2,"铺轨","钢轨真正嵌进了大地的枕木"],[3,"轧钢厂","三班倒全在紧着铁路"],[6,"退役","从干线正线上替换下来的旧钢轨"]]],
      ["环线",[[4,"首次环行","第二十八天下午四点十分"],[5,"新住址","南原站水站街一号"]]]
    ],
    shores:[
      ['二号系缆柱',[[1,'旧码头','霍尔摸了摸那根系缆柱'],[3,'小艇靠岸','二号系缆柱'],[6,'第二场风暴','二号旧系缆柱']]],
      ['求援短电',[[2,'电文发出','盐坎已抵达'],[3,'二十小时以后','发回那封短电']]],
      ['名册',[[4,'核对姓名','两处以上交叉印证'],[4,'登艇前','转运名册']]],
      ['深井',[[5,'取水与蓄水','深井抽出来的水'],[6,'风季复查','深井凉水']]]
    ]
  };
  function passageIndex(b){
    const threads=indexes[b.id];
    if(!threads||!b.chapters.length)return '';
    return '<div class="shore-lines"><h2>章段索引</h2>'+threads.map(([key,points])=>
      '<div class="thread"><strong>'+key+'</strong><div>'+points.map(([n,title,word])=>
        '<a href="#passage/'+b.id+'/'+n+'/'+encodeURIComponent(word)+'"><small>'+pad(n)+'</small>'+title+'</a>').join('')+'</div></div>').join('')+'</div>';
  }
  function detail(b){
    if(b.ref)return referenceDetail(b);
    document.title='《'+b.name+'》 | 伊顿图书馆';
    main.innerHTML=`<div class="wrap volume">
      ${back(backTo,backTo==='shelf/novels'?'小说目录':nav.find(n=>n[0]===backTo)?.[1]||'馆藏选读')}
      <div class="volume-intro">
       <div class="volume-art" style="--volume:${b.accent}">
        <img src="${image(b.cover)}" alt="${E.artTitle(b.cover)}"><span>EL / ${pad(books.indexOf(b)+1)}</span>
        <div>${b.type}<i></i>伊顿纪元 ${b.year} 年</div>
       </div>
       <div><div class="volume-meta">${cite(b)}<span>${b.edition}</span></div>
        <h1>${b.name}</h1><p class="byline">${b.by}<span></span>${extent(b)}${b.chars?'　·　约 '+lengthText(b):''}</p>
        <p class="lede">${b.desc}</p><div class="actions">${readLink(b)}${recent(b)?`<a href="#read/${b.id}/1" class="quiet-link">从头阅读</a>`:''}</div>
       </div></div>
      <div class="volume-info">
       <section><h2>本册目录</h2><div class="contents">${toc(b)}</div>${passageIndex(b)}</section>
       <aside><h2>版本说明</h2><p>${b.note}</p>
        <a class="verifier" href="${orgURL('education')}">议会教育席　·　公共阅览本核录 ${icon('go')}</a>
        ${link(caseURL(b.record),E.record(b.record).name,b.id==='surface'?'延伸档案 · 山地调查':'议会档案')}
        ${link(orgURL(b.org),E.org(b.org).name,'相关机构')}
        ${link(E.entryURL(b.entry),E.entryName(b.entry),'文明档案馆')}
        ${b.id==='tracks'?link('/eden-archive/gov/transport/#fleet','环山铁路机车与车厢','伊顿公共交通网'):''}
         ${b.id==='cities'?link('/eden-archive/gov/transport/#stations','六城客站与换乘','伊顿公共交通网'):''}
         ${b.id==='cities'?link('/eden-archive/gov/radio/#listen/1050917-1200/2','站钟校时，午后复走','联合广播 · 登陆城'):''}
        ${link(bookURL(b.peer),'《'+book(b.peer).name+'》','关联阅读')}
       </aside>
      </div>${b.id==='cities'?E.townIndex():''}</div>`;
  }
  function referenceDetail(b){
    document.title=b.name+' | 伊顿图书馆';
    main.innerHTML=`<div class="wrap volume">
      ${back(backTo==='search'?'search':'rack/'+b.id,backTo==='search'?'全文检索':'馆藏书架')}
      <div class="volume-intro"><div class="volume-art" style="--volume:var(--accent)">
       <img src="${image(b.cover)}" alt="${E.artTitle(b.cover)}"><span>${b.code}</span><div>${b.type}<i></i>专题文献</div>
      </div><div><span class="eyebrow">EDEN　 /　 REFERENCE</span>
       <h1>${b.name}</h1><p class="byline">专题文献<span></span>${b.chapters.length} 节　·　约 ${lengthText(b)}</p>
       <p class="lede">${b.desc}</p><div class="actions">${readLink(b)}${recent(b)?`<a class="quiet-link" href="#read/${b.id}/1">从头阅读</a>`:''}</div>
      </div></div><div class="volume-info"><section><h2>本册目录</h2><div class="contents">${toc(b)}</div></section>
      <aside><h2>关联查阅</h2>${b.entry?link(E.entryURL(b.entry),E.entryName(b.entry),'文明档案馆'):link('/eden-archive/gov/#4','深空档案','文明档案馆')}
      ${link('#rack/'+b.id,'馆藏书架','伊顿图书馆')}</aside></div></div>`;
  }
  function search(){
    document.title='全文检索 | 伊顿图书馆';
    main.innerHTML=`<div class="wrap lib-index"><span class="eyebrow">TEXT INDEX</span><h1>全文检索</h1>
      <label class="searchbox">${icon('search')}<input type="search" autocomplete="off" placeholder="书名、作者、地名或正文片段" aria-label="检索图书全文" value="${esc(lastQ)}"></label>
      <div class="quick">${['圣赫尔达号','灰湖','盐坎','黑膏','南原','短须螺'].map(t=>`<button>${t}</button>`).join('')}</div><div class="search-results"></div></div>`;
    const q=main.querySelector('input'),res=main.querySelector('.search-results');
    const draw=()=>{
      lastQ=q.value.trim();
      if(!lastQ){res.innerHTML=`<div class="books">${books.map(tile).join('')}</div>`;return}
      const found=[];
      for(const b of allBooks){
        if(E.match([b.name,b.by,b.type,b.edition,b.note,b.desc,b.novel?'小说':'',eYear(b)].join(' '),lastQ))found.push([b,0,b.desc]);
        for(const [i,c] of b.chapters.entries()){
          const body=c.head+'　'+c.body.join('').replaceAll('> ','');
          if(E.match([b.name,body].join(' '),lastQ)&&!E.match(b.name,lastQ))found.push([b,i+1,body]);
        }
      }
      res.innerHTML=`<p class="matches" role="status">${found.length?'共 '+found.length+' 项':'未找到相符内容。可缩短关键词，或用空格分开检索。'}</p>`+found.map(([b,n,txt])=>{
        const term=lastQ.split(/\s+/).find(w=>txt.toLowerCase().includes(w.toLowerCase()))||'';
        const pos=txt.toLowerCase().indexOf(term.toLowerCase()),start=Math.max(0,pos-24);
        const range=txt.slice(start,start+128);
        return `<a class="hit" href="${n?'#hit/'+b.id+'/'+n+'/'+encodeURIComponent(lastQ):'#book/'+b.id}">
            <img src="${image(b.cover,true)}" alt=""><div><h3>${b.name} <span>　/　${n?b.chapters[n-1].head:b.by}</span></h3>
            <p>${start?'…':''}${hilite(range,term)}${txt.length>start+128?'…':''}</p></div>${icon('go')}</a>`
      }).join('');
    };
    q.oninput=draw;
    main.querySelector('.quick').onclick=e=>{if(e.target.matches('button')){q.value=e.target.textContent;draw();q.focus()}};
    draw();requestAnimationFrame(()=>q.focus({preventScroll:true}));
  }
  function eYear(b){return b.ref?b.code+' '+b.edition:'伊顿纪元'+b.year+'年'}
  function hilite(txt,words,bold){
    if(!words&&!bold)return esc(txt);
    const keys=(words||'').split(/\s+/).filter(Boolean).map(x=>x.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&'));
    // Match on the original sentence so a query may cross the edge of bold text.
    const matches=keys.length?[...txt.matchAll(new RegExp(keys.join('|'),'gi'))]:[];
    let end=0;
    return (bold||[txt]).map((part,i)=>{
      let pos=end,out='';end+=part.length;
      for(const hit of matches){
        const left=Math.max(pos,hit.index),right=Math.min(end,hit.index+hit[0].length);
        if(left>=right)continue;
        out+=esc(txt.slice(pos,left))+'<mark>'+esc(txt.slice(left,right))+'</mark>';
        pos=right;
      }
      out+=esc(txt.slice(pos,end));
      return i%2?'<strong>'+out+'</strong>':out;
    }).join('');
  }
  function desk(){
    document.title='我的书架 | 伊顿图书馆';
    const list=allBooks.filter(b=>valid(b,recent(b)?.n)).sort((a,b)=>recent(b).time-recent(a).time);
    const marks=Object.values(libraryState.marks).filter(m=>valid(book(m.id),m.n)).sort((a,b)=>b.time-a.time);
    main.innerHTML=`<div class="wrap lib-index desk"><span class="eyebrow">READING DESK</span><h1>我的书架</h1>
      <p>${persistEnabled?'进度、书签和阅读偏好保存在本机当前浏览器。':'当前浏览器未允许本地保存，本次阅读期间仍可使用书签。'}</p>
      ${link('/eden-archive/gov/services/#apply/reader','申领公共图书馆借阅证','伊顿居民服务网')}
      <h2>继续阅读</h2>${list.length?`<div class="desk-list">${list.map(b=>{
        const {n,percent}=recent(b);
        return `<a class="desk-item" href="#resume/${b.id}"><img alt="" src="${image(b.cover,true)}"><div>
        <h3>${b.name}</h3><small>${b.chapters[n-1].name}　·　${percent}%</small>
        <div class="desk-progress"><i style="width:${percent}%"></i></div></div>${icon('arrow')}</a>`
      }).join('')}</div>`:`<p>打开一本书后，可以在这里接着读。</p><a class="button ghost" href="#shelf">浏览馆藏 ${icon('arrow')}</a>`}
      <h2>书签　<small>${pad(marks.length)}</small></h2>
      ${marks.length?marks.map(m=>{
        const b=book(m.id);
        return `<div class="desk-mark"><a href="#mark/${b.id}/${m.n}">${icon('bookmark')}<div><h3>${b.name}　·　${b.chapters[m.n-1].name}</h3><p>${esc(m.snip||'')}</p></div></a>
        <button type="button" data-remove="${b.id}/${m.n}" aria-label="移除${b.name}的本节书签">移除</button></div>`
      }).join(''):'<p>阅读时选择「书签」可标记当前段落。</p>'}</div>`;
    main.querySelectorAll('[data-remove]').forEach(el=>el.onclick=()=>{delete libraryState.marks[el.dataset.remove];persist();desk()});
  }
  function figure(plate){
    if(!plate)return '';
    const [id,cap]=plate;
    return `<figure class="reader-image"><button data-photo="${id}" aria-label="展开插图"><img src="${image(id)}" width="1600" height="900" alt="${E.artTitle(id)}">${icon('image')}</button><figcaption>${cap}</figcaption></figure>`;
  }
  const anchorKey=()=>current?.b.id+'/'+current?.n;
  function reader(b,n,at,term='',passage=false){
    const c=b.chapters[n-1],last=b.chapters.length;
    const chapterTitle=b.ref&&c.name==='总述'?b.name:c.name;
    document.title=(chapterTitle===b.name?b.name:chapterTitle+' · '+b.name)+' | 伊顿图书馆';
    const topics={cities:['terraces',...E.towns.map(t=>t.key)],surface:['river','cloud','lagoon','tide','lake','seabed','snail']};
    const related=topics[b.id]?.[n-1]||b.entry;
    const maps={river:['water','陆地水系'],cloud:['climate','气候分区'],lagoon:['water','陆地水系'],tide:['currents','洋流潮汐'],lake:['water','陆地水系'],seabed:['seabed','海底地形'],snail:['landing','登陆城']};
    const map=b.id==='cities'&&n>1?[related,E.entryName(related)]:b.id==='surface'?maps[related]:null;
    const mapLink=map?link(E.atlasURL(map[0]),map[1],'行星探索 · '+(E.towns.some(t=>t.key===map[0])?'定位城市':'专题图层')):'';
    document.body.classList.add('reading');
    document.body.dataset.theme=libraryState.theme;
    const fromSearch=term&&!passage;
    current={b,n,ready:false,passage};
    const diagram=E.figures?.slot(b.id,n)||'';
    const endLink=b.ref?`<a href="#rack/${b.id}"><span><small>本册读毕</small>回到书架</span>${E.symbol('shelf')}</a>`:`<a href="#book/${b.peer}"><span><small>本册读毕　/　关联阅读</small>${book(b.peer).name}</span>${icon('arrow')}</a>`;
    const starTable=b.id==='ref10'?link('/eden-archive/gov/space/#objects','天体名录与观测记录','伊顿太空探索总局'):'';
    const further=b.ref?starTable+link('#rack/'+b.id,'返回馆藏书架','伊顿图书馆')+(related?link(E.entryURL(related),E.entryName(related),'文明档案馆'):link('/eden-archive/gov/#4','深空档案','文明档案馆')):link(E.entryURL(related),E.entryName(related),'文明档案馆')+(mapLink||link(caseURL(b.record),E.record(b.record).name,'议会档案'));
    main.innerHTML=`<div class="read-meter" aria-hidden="true"><i></i></div>
      <div class="read-layout wrap">
      <aside class="read-index">
        <a href="#book/${b.id}" class="index-title">${b.name}${icon('go')}</a>
        <div class="index-sub">${b.by}　/　${b.edition}</div>
        <div class="contents">${toc(b,n)}</div>
        ${b.ref?`<a href="#rack/${b.id}" class="index-bottom">${E.symbol('shelf')} 馆藏书架</a>`:''}
        <a href="#desk" class="index-bottom">${icon('mark')} 我的书架</a>
      </aside>
      <div class="reading-tools">
       <button class="read-toc" type="button" data-action="contents" aria-label="目录" aria-expanded="false">${icon('index')}<span>目录</span></button>
       ${button('缩小字号','smaller','text')}<output class="size" aria-label="当前字号"></output>${button('放大字号','larger','text')}
       <button type="button" data-action="theme">${icon('sun')}<span></span></button>
       <button type="button" data-action="bookmark"></button>
       <a aria-label="${passage?'返回章段索引':'本册信息'}" href="#book/${b.id}">${icon(passage?'index':'library')}<span>${passage?'索引':'本册'}</span></a>
       <output class="read-percent" aria-label="全书进度"></output>
      </div>
      <section class="chapter">
        <a class="reader-return" href="#${fromSearch?'search':'book/'+b.id}">${icon('back')}${fromSearch?'检索结果':passage?'章段索引':b.name}</a>
        <div class="chapter-label">${b.ref?b.type+'　/　'+b.code:c.label}<i></i><span>${pad(n)} / ${pad(last)}</span></div>
        <h1>${hilite(chapterTitle,term)}</h1>
        <article class="prose${b.ref?' reference-prose':''}">${b.ref?'':c.body.map((p,i)=>{
          const quote=p.startsWith('> '),tag=quote?'blockquote':'p';
          const text=hilite(quote?p.slice(2):p,term,c.bold?.[i]);
          return `<${tag} data-paragraph="${i}">${text}</${tag}>${i===c.plateAt?figure(c.plate):''}${i===Math.min(2,c.body.length-1)?diagram:''}`
        }).join('')}</article>
        <div class="chapter-nav">
          ${n>1?`<a href="#read/${b.id}/${n-1}">${icon('back')}<span><small>上一节</small>${b.chapters[n-2].name}</span></a>`:back('book/'+b.id,'本册目录')}
          ${n<last?`<a href="#read/${b.id}/${n+1}"><span><small>下一节</small>${b.chapters[n].name}</span>${icon('arrow')}</a>`:endLink}
        </div>
        <div class="reader-links">${further}</div>
        <div class="read-note" role="status"></div>
      </section></div>`;
    if(b.ref){
      const node=main.querySelector('.prose');
      E.decorateReference(node,c,term,hilite);
      node.onclick=e=>{
        const a=e.target.closest('button[data-plate]');if(!a)return;
        light.innerHTML=`<figure><img alt=""><figcaption></figcaption></figure>${button('关闭插图','close','close')}`;
        const im=light.querySelector('img');im.src=a.dataset.plate;im.alt=a.dataset.caption;
        light.querySelector('figcaption').textContent=a.dataset.caption;
        light.showModal();
      };
    }
    E.figures?.init(main);
    const actions=main.querySelector('.reading-tools');
    actions.onclick=e=>{
      const action=e.target.closest('[data-action]')?.dataset.action;if(!action)return;
      if(action==='contents')return toggleContents();
      if(action==='bookmark'){
        const key=anchorKey();
        if(libraryState.marks[key]){delete libraryState.marks[key];say('已移除本节书签')}
        else{libraryState.marks[key]=Object.assign({id:b.id},position());say('已标记当前阅读位置')}
      }else if(action==='theme'){
        libraryState.theme=libraryState.theme==='ink'?'paper':'ink';
      }else{
        const anchor=position();
        libraryState.size+=action==='smaller'?-2:2;
        libraryState.size=Math.min(25,Math.max(17,libraryState.size));
        updateTools();restoreAnchor(anchor);
      }
      persist();updateTools();if(!persistEnabled)say('仅在本次阅读中保留');
    };
    updateTools();
    main.querySelector('[data-photo]')?.addEventListener('click',()=>{
      light.innerHTML=`<figure><img src="${image(c.plate[0])}" alt="${E.artTitle(c.plate[0])}"><figcaption>${c.plate[1]}</figcaption></figure>${button('关闭插图','close','close')}`;
      light.showModal();
    });
    const target=current;
    requestAnimationFrame(()=>{
      if(target!==current)return;
      revealChapter();
      const hit=main.querySelector('mark');
      if(term&&hit)hit.scrollIntoView({block:'center'});
      else if(at)restoreAnchor(at);
      current.ready=true;
      tick(true);
    });
  }
  function updateTools(){
    const get=action=>main.querySelector('[data-action="'+action+'"]');
    main.style.setProperty('--body-size',libraryState.size+'px');
    main.querySelector('.size').textContent=libraryState.size;
    get('smaller').disabled=libraryState.size<=17;
    get('smaller').querySelector('path').setAttribute('d','M2 18 8 4l6 14M16 11h6');
    get('larger').disabled=libraryState.size>=25;
    document.body.dataset.theme=libraryState.theme;
    const theme=get('theme');
    theme.lastElementChild.textContent=libraryState.theme==='ink'?'纸色':'夜间';
    theme.ariaLabel='切换至'+theme.lastElementChild.textContent+'阅读';
    const mark=get('bookmark'),has=!!libraryState.marks[anchorKey()];
    mark.setAttribute('aria-pressed',has);
    mark.ariaLabel=has?'移除本节书签':'添加书签';
    mark.innerHTML=icon(has?'bookmark':'mark')+'<span>'+(has?'已标记':'书签')+'</span>';
  }
  function revealChapter(){
    const list=main.querySelector('.read-index'),active=list?.querySelector('[aria-current]');
    if(!active||!list.clientHeight)return;
    const y=active.getBoundingClientRect().top-list.getBoundingClientRect().top;
    if(y<0||y+active.offsetHeight>list.clientHeight){
      list.scrollTop+=y-(list.clientHeight-active.offsetHeight)/2;
    }
  }
  function toggleContents(open=!main.classList.contains('toc-open')){
    main.classList.toggle('toc-open',open);
    main.querySelector('.read-toc')?.setAttribute('aria-expanded',String(open));
    if(open){revealChapter();main.querySelector('.read-index [aria-current]')?.focus({preventScroll:true})}
  }
  light.onclick=e=>{if(e.target===light||e.target.closest('button'))light.close()};
  document.addEventListener('pointerdown',e=>{
    if(main.classList.contains('toc-open')&&!e.target.closest('.read-index,.read-toc'))toggleContents(false);
  });
  let sayTimer,saveTimer;
  function say(msg){
    const el=main.querySelector('.read-note');
    clearTimeout(sayTimer);el.textContent=msg;
    sayTimer=setTimeout(()=>el.textContent='',2100);
  }
  // Store the paragraph and relative offset so a changed window or font can restore the passage.
  function readTop(){
    const tools=main.querySelector('.reading-tools');
    return (getComputedStyle(tools).position==='sticky'&&innerWidth<=940?tools:document.querySelector('header')).getBoundingClientRect().bottom+18;
  }
  function position(){
    const {b,n}=current;
    const p=[...main.querySelectorAll('[data-paragraph]')],y=readTop();
    let index=p.findIndex(el=>el.getBoundingClientRect().bottom>y);
    if(index===-1)index=p.length-1;
    const r=p[index].getBoundingClientRect();
    // Remember the picture or interactive plate if the top line falls inside it.
    const blocks=[...main.querySelector('.prose').children];
    const block=Math.max(0,blocks.findLastIndex(element=>element.getBoundingClientRect().top<=y));
    const frame=blocks[block].getBoundingClientRect();
    const distance=blocks[block+1]?.getBoundingClientRect().top-frame.top||frame.height;
    const prose=main.querySelector('.prose').getBoundingClientRect();
    const progress=Math.max(0,Math.min(1,(y-prose.top)/Math.max(1,prose.height-(innerHeight-y)*.8)));
    return {n,index,fulltext:b.novel?1:undefined,top:scrollY<25,offset:(y-r.top)/r.height,block,fraction:(y-frame.top)/Math.max(1,distance),time:Date.now(),
      snip:p[index].textContent.slice(0,54),percent:Math.round((n-1+progress)*100/b.chapters.length)};
  }
  function restoreAnchor(a){
    if(a.top)return window.scrollTo(0,0);
    const blocks=main.querySelector('.prose').children;
    if(blocks[a.block]&&Number.isFinite(a.fraction)){
      const r=blocks[a.block].getBoundingClientRect();
      const distance=blocks[a.block+1]?.getBoundingClientRect().top-r.top||r.height;
      window.scrollBy({top:r.top+Math.round(distance*a.fraction)-readTop(),behavior:'instant'});
      return;
    }
    const el=main.querySelector('[data-paragraph="'+Number(a.index)+'"]');
    if(!el)return;
    const r=el.getBoundingClientRect();
    window.scrollBy({top:r.top+Math.round(r.height*a.offset)-readTop(),behavior:'instant'});
  }
  function tick(sync=false){
    if(!current?.ready||shifting)return;
    const at=position();if(!current.passage)libraryState.positions[current.b.id]=at;
    const txt=at.percent+'%';
    main.querySelector('.read-percent').textContent=txt;
    main.querySelector('.read-meter i').style.width=txt;
    clearTimeout(saveTimer);
    if(sync)persist();else saveTimer=setTimeout(persist,220);
  }
  let queued=false;
  window.addEventListener('scroll',()=>{if(!queued&&current){queued=true;requestAnimationFrame(()=>{tick();queued=false})}},{passive:true});
  window.addEventListener('pagehide',()=>tick(true));
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||light.open)return;
    if(e.key==='Escape'&&main.classList.contains('toc-open')){
      toggleContents(false);main.querySelector('.read-toc')?.focus({preventScroll:true});return;
    }
    if(e.target.matches('input,button,select,textarea'))return;
    if(e.key==='/'&&!current){e.preventDefault();location.hash='search';main.querySelector('input')?.focus();return}
    if(!current)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      const n=current.n+(e.key==='ArrowRight'?1:-1);
      if(valid(current.b,n)){e.preventDefault();location.hash='read/'+current.b.id+'/'+n}
    }
  });
  const decode=raw=>{try{return decodeURIComponent(raw||'').slice(0,160)}catch{return ''}};
  function route(){
    const [page='shelf',id,no,rawTerm]=location.hash.slice(1).split('/').filter(Boolean);
    const b=book(id),prev=current;
    if(page==='match'&&b?.ref&&b.chapters.length){
      const term=decode(no);
      const i=b.chapters.findIndex(c=>E.match(c.head+c.body.join(''),term));
      location.replace(i<0?'#book/'+id:'#hit/'+id+'/'+(i+1)+'/'+encodeURIComponent(term));return;
    }
    tick(true);shifting=true;
    const anchor=page==='mark'?libraryState.marks[id+'/'+no]:page==='resume'&&b?recent(b):null;
    const n=Number(anchor?.n||no||1);
    const reading=['read','resume','mark','hit','passage'].includes(page)&&b&&valid(b,n);
    const direction=prev&&reading&&prev.b===b?(n>prev.n?'next':'back'):'view';
    if(previous==='shelf'&&page!=='shelf')shelfY=scrollY;
    if(['shelf','desk','search','rack'].includes(previous))backTo=previous==='shelf'?shelfRoute():previous;
    const restore=page==='shelf'&&(previous==='book'||previous==='read'||previous==='resume');
    const backToIndex=page==='book'&&indexes[id]&&previous==='passage'&&prevBook===b;
    const cover=page==='book'&&previous==='shelf'?b:previous==='book'&&page==='shelf'?prevBook:null;
    const pair=cover?['.book-tile[href="#book/'+CSS.escape(cover.id)+'"] img','.volume-art img']:null;
    previous=page;prevBook=b;
    E.change(()=>{
      if(light.open)light.close();
      closeStack?.();closeStack=null;document.body.classList.remove('stack-room');
      current=null;
      document.body.classList.remove('reading');delete document.body.dataset.theme;
      main.classList.remove('toc-open');
      E.tab(['desk','search','rack'].includes(page)?page:b?.ref?'rack':'shelf');
      if(page==='shelf'){
        if(id==='novels')filter='小说';
        else if(filter==='小说')filter='全部';
        shelf(id==='novels'&&!restore);
      }
      else if(page==='rack')closeStack=E.mountRack(main,id,start);
      else if(page==='search')search();
      else if(page==='desk')desk();
      else if(page==='book'&&b){
        detail(b);
        if(backToIndex)requestAnimationFrame(()=>main.querySelector('.shore-lines')?.scrollIntoView({block:'center'}));
      }
      else if(reading)reader(b,n,anchor,['hit','passage'].includes(page)?decode(rawTerm):'',page==='passage');
      else main.innerHTML='<div class="notice"><p>未找到本册或指定章节。</p><a class="button" href="#shelf">回到馆藏</a></div>';
      shifting=false;
    },direction,{restore,y:restore?shelfY:0,pair:restore?pair?.reverse():pair});
  }
  history.scrollRestoration='manual';
  (window.edsLoad||(p=>p))(Promise.all([E.loadBooks(),E.loadReferences()])).then(()=>{
    alignShoreBookmarks();alignNovels();
    window.addEventListener('hashchange',route);route();
  }).catch(()=>window.edsError?.());
})();
