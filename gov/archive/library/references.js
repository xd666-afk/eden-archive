/* 图书馆沿用原档案号。只读公开编订本，不另存第二套原稿。 */
(() => {
  const E=Eden;
  const catalogue=[
    ['伊顿地理与文明概览','地理',65,'伊顿的三块主要陆地、六座城市和两个纪元。','terraces'],
    ['伊顿双月潮汐与洋流','海洋',44,'不同岸段的潮差、潮流及其与海盆地形的关系。','tide'],
    ['伊顿城市天际线','城建',30,'从沿岸和谷地辨识六城的建筑轮廓与地标。','landing'],
    ['伊顿本土材料·黑膏','材料',72,'内陆盐湖黑膏的形成条件、材料性质和使用记录。','lagoon'],
    ['伊顿水系与分水岭','水文',73,'分水岭两侧的常年河、季节河与湖泊补给。','river'],
    ['伊顿海洋生命演化','生物',52,'循潮间带、浅海与远洋记录查阅海洋生命的主要分支。','seabed'],
    ['伊顿环境改造与原生生态','环境',22,'低地定居条件的变化与本地物种的存续记录。','snail'],
    ['伊顿自然史·海底与生命演化','自然史',46,'从大洋底部的起伏，到不同海域的生命分化。','seabed'],
    ['伊顿自然生态总录','生态',50,'汇编陆地、淡水、沿岸和海洋的生态调查。','cloud'],
    ['新太阳系天体名录','天文',53,'按轨道次序编列新太阳系主要天体。',null],
    ['北地生态分区报告','生态',26,'北地九处主要生境及邻近海域的分区调查。','lake'],
    ['伊顿历史年表','历史',47,'由方舟号登陆至伊顿纪元的纪年与重要事件。','governance']
  ];
  E.references=catalogue.map(([name,type,cover,desc,entry],i)=>({
    id:'ref'+E.pad(i+1),name,type,cover,desc,entry,ref:true,
    edition:'专题文献',by:'伊顿图书馆',code:'EA / '+E.pad(i+1),chapters:[],accent:'#ff732d'
  }));
  E.loadReferences=async()=>{
    try{
      const r=await fetch('/eden-archive/gov/catalog.json?v=b4b5dca75e');
      if(!r.ok)throw Error('catalog');
      const db=await r.json(),docs=new Map(E.references.map(b=>[b.name+'.md',b]));
      const path=src=>{
        try{const u=new URL(src,location.origin+'/');if(u.origin===location.origin)return decodeURIComponent(u.pathname.replace('/eden-archive/gov/','').slice(u.pathname.startsWith('/eden-archive/gov/')?0:1))}catch{}
        return '';
      };
      for(const b of E.references){
        const md=db[b.name+'.md'];
        if(!md){b.unavailable=true;continue}
        const node=document.createElement('template');
        node.innerHTML=marked.parse(md);
        const root=node.content;
        root.querySelectorAll('script,style,iframe,object,embed,form,link,base').forEach(e=>e.remove());
        for(const el of root.querySelectorAll('*'))for(const a of [...el.attributes]){
          if(!['src','alt','href','colspan','rowspan','align'].includes(a.name))el.removeAttribute(a.name);
        }
        for(const el of root.querySelectorAll('a,img')){
          const isLink=el.tagName==='A',key=path(el.getAttribute(isLink?'href':'src')||'');
          if(!key||!Object.hasOwn(db,key)){el.replaceWith(el.textContent||el.alt||'');continue}
          if(isLink&&docs.has(key)){
            el.setAttribute('href','#read/'+docs.get(key).id+'/1');continue;
          }
          if(!/\.(png|jpg|webp)$/i.test(key)){el.replaceWith(el.textContent);continue}
          const src='/eden-archive/gov/'+encodeURI(key),alt=el.alt||el.textContent||key.split('/').pop().split('.')[0];
          const btn=document.createElement('button');
          btn.type='button';btn.dataset.plate=src;btn.dataset.caption=alt;
          if(isLink){btn.className='reference-link';btn.textContent=alt+' ↗'}
          else{
            btn.className='reference-map';btn.ariaLabel='放大插图　'+alt;
            el.src=src;el.loading='lazy';el.decoding='async';
            btn.innerHTML=E.icon('image');btn.prepend(el.cloneNode());
          }
          el.replaceWith(btn);
        }
        for(const table of root.querySelectorAll('table')){
          const wrap=document.createElement('div');wrap.className='reference-table';wrap.tabIndex=0;
          wrap.setAttribute('aria-label','表格，可横向滚动');table.replaceWith(wrap);wrap.append(table);
        }
        root.querySelectorAll('h1').forEach(h=>h.remove());
        // Preserve prefaces and single-table registers. Short opening notes travel with the first section.
        let heading='',blocks=[];
        function finish(){
          if(!blocks.length)return;
          const label=E.pad(b.chapters.length+1),name=heading||b.name;
          const body=blocks.map(el=>el.textContent.trim()||el.querySelector('img')?.alt||'插图');
          b.chapters.push({label,name,head:label+'　'+name,body,markup:blocks.map(el=>el.outerHTML).join('')});
          blocks=[];
        }
        for(const el of root.children){
          if(el.tagName==='H2'){
            if(heading||blocks.some(x=>x.textContent.trim().length>50)||blocks.length>=3)finish();
            heading=el.textContent.trim().replace(/^第[一二三四五六七八九十]+[节篇]\s*/,'');continue;
          }
          if(el.tagName!=='HR')blocks.push(el);
        }
        finish();
        if(!b.chapters.length)b.unavailable=true;
        if(b.chapters.length>1&&b.chapters[0].name===b.name)b.chapters[0].name='总述';
        b.chars=b.chapters.reduce((n,c)=>n+c.body.join('').replace(/\s/g,'').length,0);
      }
    }catch(e){
      E.references.forEach(b=>{if(!b.chapters.length)b.unavailable=true});
      console.warn('专题文献暂未载入',e);
    }
  };
  E.decorateReference=(root,c,term,highlight)=>{
    root.innerHTML=c.markup;
    if(term){
      const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
      const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
      const t=document.createElement('template');
      for(const node of nodes){
        const s=highlight(node.data,term);
        if(!s.includes('<mark>'))continue;
        t.innerHTML=s;node.replaceWith(t.content.cloneNode(true));
      }
    }
    [...root.children].forEach((el,i)=>el.dataset.paragraph=i);
  };
})();
