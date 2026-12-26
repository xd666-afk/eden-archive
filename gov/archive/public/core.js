/* 伊顿公共馆网 · 共用导航、影像地址和过渡 */
window.Eden = (() => {
  const E = {};
  const paths = {
    archive:'<path d="M3 5h18v4H3zM5 9v11h14V9M10 13h4"/>',
    council:'<path d="M3 19h18M5 16h14M6 13V9m4 4V9m4 4V9m4 4V9M2 6h20L12 2z"/>',
    library:'<path d="M12 6C10 4 6 4 2 4v14c4 0 8 0 10 2 2-2 6-2 10-2V4c-4 0-8 0-10 2Zm0 0v14"/>',
    search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    arrow:'<path d="M2 12h19m-7-7 7 7-7 7"/>',
    back:'<path d="M22 12H3m7-7-7 7 7 7"/>',
    go:'<path d="M5 19 19 5M6 5h13v13"/>',
    network:'<path d="M2 2h7v7H2zM2 15h7v7H2zM15 15h7v7h-7zM14 6l4-4 4 4-4 4z"/>',
    close:'<path d="M5 5l14 14M5 19 19 5"/>',
    index:'<path d="M8 5h14M8 12h14M8 19h14M2 5h2M2 12h2M2 19h2"/>',
    mark:'<path d="M5 3h14v18l-7-5-7 5z"/>',
    bookmark:'<path d="M5 3h14v18l-7-5-7 5z" fill="currentColor"/>',
    text:'<path d="M2 18 8 4l6 14M5 13h6m5-2h6m-3-3v6"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>',
    down:'<path d="m5 9 7 7 7-7"/>',
    image:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
    locate:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.4"/><path d="M12 0v6m0 12v6M0 12h6m12 0h6"/>',
    list:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/>',
    check:'<path d="M3 12l6 6L21 6"/>'
  };
  E.icon = name => '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">'+paths[name]+'</svg>';
  // Fixed 24-unit silhouettes for the public collection, cut from one flat colour.
  const glyph={
    archive:'M2 4h20v5H2zM4 11h16v10H4zm5 2v2h6v-2z',
    planet:'M3 11A9 9 0 0 1 20 8L3 15Q2.6 13 3 11M4 17l17-7A9 9 0 0 1 4 17M0 16l2-1v2l-2 1zM22 7l2-1v2l-2 1z',
    nature:'M1 17l7-12 4 7 3.5-5L23 19H12l-4-7-3 5zM1 20h9l1.2 2H1zM17 3h4v4h-4z',
    city:'M1 20v-7h4v7zM7 20V7h4v13zM13 20V3h4v17zM19 20V9h4v11zM0 21h24v2H0z',
    council:'M1 8l11-6 11 6v1H1zM3 11h4v7H3zm7 0h4v7h-4zm7 0h4v7h-4zM1 20h22v2H1z',
    stars:'M13 1l2.4 8.6L24 12l-8.6 2.4L13 23l-2.4-8.6L2 12l8.6-2.4zM2 2h4v4H2zM20 18h3v3h-3z',
    photo:'M1 3h22v18H1zM3 5v12l5-5 3 3 5-6 5 6V5zM5 7h4v3H5z',
    library:'M1 4l10 3v15L1 19zM13 7l10-3v15l-10 3zM6 2h12l-6 2z',
    radio:'M12 4l1.3 3.5L17 9l-3.7 1.5L12 14l-1.3-3.5L7 9l3.7-1.5zM6 1 7.5 3a8 8 0 0 0 0 12L6 17A10 10 0 0 1 6 1ZM18 1l-1.5 2a8 8 0 0 1 0 12l1.5 2a10 10 0 0 0 0-16ZM10 14l1.5 2-2.2 6H6ZM14 14l-1.5 2 2.2 6H18Z',
    transport:'M6 1h12l3 4v11l-3 2 4 5h-5l-2-3H9l-2 3H2l4-5-3-2V5zM6 6v5h12V6zM6 13v2h3v-2zM15 13v2h3v-2z',
    shelf:'M1 3h4v16H1zM7 3h4v16H7zM12 4l4-1 5 15-4 1zM0 20h24v2H0z',
    map:'M1 5l6-3v17l-6 3zM9 2l6 3v17l-6-3zM17 5l6-3v17l-6 3z',
    file:'M4 2h11l5 5v15H4zM7 10v2h10v-2zM7 15v2h7v-2zM14 4v4h4z',
    measure:'M1 4h22v16H1zM3 6v12h18V6h-2v5h-2V6h-4v9h-2V6H7v5H5V6z',
    compass:'M12 1l10 11-10 11L2 12zM12 5l-3 10 3-1 3 1z'
  };
  E.symbol=name=>'<svg class="eden-symbol" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="'+(glyph[name]||glyph.file)+'"/></svg>';
  E.pad = n => String(n).padStart(2,'0');
  E.esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
  E.match = (value,query) => query.trim().toLowerCase().split(/\s+/).every(word=>value.toLowerCase().includes(word));
  E.image = (id,small=false) => small?'/eden-archive/gov/archive/thumb/'+id+'.jpg':'/eden-archive/gov/archive/plates/'+id+'.webp';
  E.prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
  E.net = site => {
    const sites = [
      ['archive','文明档案馆','Archive','/eden-archive/gov/#0'],
      ['council','伊顿议会','Parliament','/eden-archive/gov/council/'],
      ['library','伊顿图书馆','Library','/eden-archive/gov/library/'],
      ['radio','伊顿联合广播电台','United Radio','/eden-archive/gov/radio/'],
      ['measure','伊顿计量局','Metrology','/eden-archive/gov/measure/'],
      ['transport','伊顿公共交通网','Public Transport','/eden-archive/gov/transport/']
    ];
    const root=document.createElement('div');
    root.className='eden-net';
    root.innerHTML='<button type="button" class="net-button" aria-label="伊顿公共站点" aria-expanded="false" aria-controls="net-menu">'+E.icon('network')+'<span>公共站点</span></button>'+
       '<div id="net-menu" hidden>'+sites.map(([id,name,en,url])=>'<a href="'+url+'" '+(id===site?'aria-current="true"':'')+'>'+E.symbol(id)+'<span>'+name+'<small>'+en+'</small></span>'+ (id===site?'<b></b>':E.icon('go'))+'</a>').join('')+'</div>';
    const trigger=root.firstElementChild,menu=root.lastElementChild;
    const toggle=open=>{
      trigger.setAttribute('aria-expanded',String(open));
      menu.hidden=!open;
      if(open) document.querySelector('header nav.show')?.classList.remove('show');
    };
    trigger.onclick=()=>toggle(menu.hidden);
    menu.addEventListener('click',()=>toggle(false));
    document.addEventListener('pointerdown',e=>{if(!root.contains(e.target))toggle(false)});
    document.addEventListener('focusin',e=>{if(!root.contains(e.target))toggle(false)});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){toggle(false);trigger.focus()}});
    return root;
  };
  E.header = (site,links) => {
    const [mark,name,subtitle]={
      council:['parliament','伊顿议会','PARLIAMENT'],
      library:['library/mark','伊顿图书馆','LIBRARY'],
      radio:['radio/mark','伊顿联合广播电台','UNITED RADIO'],
      measure:['measure/mark','伊顿计量局','METROLOGY'],
      transport:['transport/mark','伊顿公共交通网','PUBLIC TRANSPORT']
    }[site];
    const head=document.querySelector('.portal-header');
    head.innerHTML='<a class="portal-logo" href="/eden-archive/gov/'+site+'/"><img src="/eden-archive/gov/archive/'+mark+'.svg" alt=""><div>'+name+'<small>EDEN '+subtitle+'</small></div></a>'+
      '<nav aria-label="站内栏目">'+links.map(([url,name])=>'<a href="#'+url+'">'+(url==='rack'?E.symbol('shelf'):'')+name+'</a>').join('')+'</nav>';
    head.append(E.net(site));
  };
  E.tab = key => {
    for(const el of document.querySelectorAll('.portal-header nav a')){
      if(el.hash==='#'+key)el.setAttribute('aria-current','page');
      else el.removeAttribute('aria-current');
    }
  };
  // Only a visible, matching seal or plate travels between the index and its entry.
  let animation,serial=0;
  const visible=img=>{
    if(!img)return false;
    const r=img.getBoundingClientRect(),top=document.querySelector('.portal-header').getBoundingClientRect().bottom;
    return r.width>0&&Math.min(innerHeight,r.bottom)-Math.max(top,r.top)>=r.height*.55;
  };
  const clearFocus=()=>{
    document.querySelector('[data-eden-focus]')?.removeAttribute('data-eden-focus');
    delete document.documentElement.dataset.turn;
  };
  E.change = (paint,mode='view',{pair,y=0,restore=false}={})=>{
    const step=++serial,main=document.querySelector('main');
    animation?.skipTransition();clearFocus();
    const apply=()=>{
      if(step!==serial)return;
      paint();
      if(restore)main.querySelectorAll('.office-tile,.book-tile,.record-row').forEach(el=>el.getAnimations().forEach(a=>a.finish()));
      window.scrollTo({top:y,behavior:'instant'});
      main.focus({preventScroll:true});
    };
    if(!document.startViewTransition||E.prefersStill.matches||!main.firstElementChild){apply();return}
    const source=pair&&main.querySelector(pair[0]),carry=source?.naturalWidth&&visible(source);
    if(carry)source.setAttribute('data-eden-focus','');
    document.documentElement.dataset.turn=mode;
    const anim=animation=document.startViewTransition(async()=>{
      apply();
      if(!carry||step!==serial)return;
      const target=main.querySelector(pair[1]);
      if(!target)return;
      for(const el of [target,target.closest('.volume-art')]){
        el?.getAnimations().filter(a=>a.animationName==='curtain').forEach(a=>a.finish());
      }
      if(!visible(target))return;
      target.setAttribute('data-eden-focus','');
      if(!target.naturalWidth)await Promise.race([target.decode().catch(()=>{}),new Promise(done=>setTimeout(done,85))]);
    });
    anim.ready.catch(()=>{});
    anim.finished.finally(()=>{if(step===serial){clearFocus();animation=undefined}});
  };
  return E;
})();
