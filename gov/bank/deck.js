/* 首页只换展品。选用、翻面和保存仍由个人网银处理。 */
const BankDeck=(()=>{
  'use strict';
  const cards=BankConfig.designs, count=cards.length;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const at=i=>(i+count)%count;
  const dwell=4800, duration=1120;
  const icons={
    previous:'M15 5 8 12l7 7',next:'M9 5l7 7-7 7',
    pause:'M9 5v14M15 5v14',play:'M7 4l12 8-12 8z'
  };
  const icon=k=>`<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2.1" fill="none" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
  const control=(cmd,name)=>`<button type="button" data-deck="${cmd}" aria-label="${name}" title="${name}">${icon(cmd)}</button>`;
  const pose=(x,y,turn,edge,scale)=>`translate(${x}%,${y}%) rotate(${turn}deg) ${edge?`perspective(2400px) rotateY(${edge}deg)`:''} scale(${scale})`;
  // 横移和纵移分别以卡宽、卡高为单位。最底下的两张在同一位置相叠。
  const positions=[[-1,0,-6,1],[1.8,1.7,-1.1,.99],[4.2,3.4,3.8,.978]];
  const place=depth=>positions[Math.min(depth,2)];
  function mount(root,skin){
    let index=Math.max(0,cards.findIndex(c=>c[0]===skin));
    let paused=reduced.matches,hover=false,inView=true,timeout,finish;
    const controller=new AbortController(),{signal}=controller;
    root.innerHTML=`<div class="eb-stage">
        <div class="eb-pack" aria-hidden="true"></div>
        <a class="eb-feature" draggable="false"></a>
      </div>
      <div class="eb-controls">
        <span class="eb-caption"><b></b><span></span></span>
        <div class="eb-steps" role="group" aria-label="预览实体卡图样">
          ${cards.map(([k,name,detail])=>`<button type="button" data-design="${k}" aria-label="${name} · ${detail}" title="${name} · ${detail}"></button>`).join('')}
        </div>
        ${control('previous','上一张卡面')}${control('pause','暂停轮播')}${control('next','下一张卡面')}
      </div>`;
    const pack=root.querySelector('.eb-pack'),feature=root.querySelector('.eb-feature'),toggle=root.querySelector('[data-deck=pause]');
    // 点击区与首张卡片四角对齐。收回的卡片不改变链接的尺寸和焦点。
    const [x,y,turn,scale]=place(0);
    feature.style.transform=pose(x,y,turn,0,scale);
    const steps=[...root.querySelectorAll('[data-design]')],cache=new Map();
    function layer(i){
      if(!cache.has(i)){
        const el=document.createElement('span');
        el.className='eb-layer';
        el.innerHTML=BankArt.card(cards[i][0]);
        cache.set(i,el);
      }
      return cache.get(i);
    }
    function schedule(){
      clearTimeout(timeout);
      if(!paused&&!hover&&inView&&!document.hidden&&!signal.aborted&&!finish)
        timeout=setTimeout(()=>show(index+1,true,true),dwell);
    }
    function setPaused(value){
      paused=value;
      const label=paused?'继续轮播':'暂停轮播';
      toggle.innerHTML=icon(paused?'play':'pause');
      toggle.title=label;
      toggle.setAttribute('aria-label',label);
      root.querySelector('.eb-caption').setAttribute('aria-live',paused?'polite':'off');
      schedule();
    }
    function label(){
      const [key,name,detail]=cards[index];
      feature.href='#card/'+key;
      feature.setAttribute('aria-label',`查看${name}实体卡图样 · ${detail}`);
      root.querySelector('.eb-caption b').textContent=Eden.pad(index+1);
      root.querySelector('.eb-caption span').textContent=name;
      steps.forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
    }
    function rest(el,depth){
      const [x,y,turn,scale]=place(depth);
      el.style.transform=pose(x,y,turn,0,scale);
      el.style.zIndex=4-depth;
      el.dataset.depth=depth;
    }
    function show(target,animate=true,auto=false){
      clearTimeout(timeout);
      finish?.();
      const next=at(target),outgoing=pack.firstElementChild;
      const moving=animate&&outgoing&&next!==index&&!reduced.matches&&!!feature.animate;
      index=next;
      if(!auto||!moving)label();
      const stack=[0,1,2].map(depth=>layer(at(index+depth)));
      if(!moving){
        stack.forEach(rest);
        pack.replaceChildren(...stack);
        schedule();return;
      }
      const incoming=stack.filter(el=>el!==outgoing);
      // 倒序一张时旧卡落在第二层。顺序轮播时它一直沉到可见卡叠的背后。
      const returnDepth=stack.includes(outgoing)?stack.indexOf(outgoing):4;
      incoming.forEach((el,i)=>rest(el,i+1));
      pack.replaceChildren(outgoing,...incoming);
      const rect=pack.getBoundingClientRect();
      const space=(document.documentElement.clientWidth-rect.right)/rect.width;
      const pull=Math.max(51,Math.min(68,20+space*100));
      const edge=80-(pull-51)*.3,shift=Math.max(10,Math.min(18.5,74-pull));
      // 抬起、侧出、换层、沉回。侧立时两张卡的投影已分开，此时才切换遮挡。
      const frames=Array.from({length:41},(_,i)=>{
        const t=i/40, amount=Math.sin(Math.PI*t)**2;
        const [x,y,turn,scale]=place(t<.5?0:returnDepth);
        const lift=-6*Math.sin(2*Math.PI*t)*Math.sin(Math.PI*t);
        return {transform:pose(x+(pull-x)*amount,y+(-2-y)*amount+lift,
          turn+(4-turn)*amount,-edge*amount,scale+(1.018-scale)*amount),
          zIndex:t<.5?5:4-returnDepth};
      });
      const timing={duration,fill:'both'};
      const flight=outgoing.animate(frames,timing);
      // 自动切换时等新图案露出再更改卡名和链接，避免刚抬起就误入下一张。
      const reveal=auto?setTimeout(label,duration*.30):null;
      const animations=[flight];
      incoming.forEach((el,i)=>{
        const depth=stack.indexOf(el);
        const [x,y,angle,s]=place(i+1),[endX,endY,endAngle,endS]=place(depth);
        rest(el,depth);
        animations.push(el.animate([
          {transform:pose(x,y,angle,0,s),easing:'cubic-bezier(.43,0,.24,1)'},
          {transform:pose(endX-shift,3+endY,endAngle+2,0,endS*.98),offset:.49,easing:'cubic-bezier(.28,0,.15,1)'},
          {transform:pose(endX,endY,endAngle,0,endS)}
        ],timing));
      });
      finish=()=>{
        flight.onfinish=null;
        clearTimeout(reveal);
        if(auto)label();
        animations.forEach(a=>a.cancel());
        stack.forEach(rest);
        pack.replaceChildren(...stack);
        finish=null;
      };
      flight.onfinish=()=>{finish();schedule()};
    }
    root.addEventListener('click',e=>{
      const button=e.target.closest('button');
      if(!button)return;
      const {design,deck}=button.dataset;
      if(design)show(steps.indexOf(button));
      else if(deck==='pause')setPaused(!paused);
      else show(index+(deck==='previous'?-1:1));
    },{signal});
    root.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return;
      e.preventDefault();
      show(index+(e.key==='ArrowLeft'?-1:1));
      if(e.target.hasAttribute('data-design'))steps[index].focus({preventScroll:true});
    },{signal});
    root.addEventListener('focusin',e=>{
      if(!root.contains(e.relatedTarget)&&e.target.matches(':focus-visible')&&e.target!==toggle)setPaused(true);
    },{signal});
    feature.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;schedule()}},{signal});
    feature.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hover=false;schedule()}},{signal});
    let start,swiped=false;
    feature.addEventListener('pointerdown',e=>{
      swiped=false;
      if(e.pointerType!=='mouse'&&e.isPrimary){start=e;clearTimeout(timeout)}
    },{signal});
    feature.addEventListener('pointercancel',()=>{start=null;schedule()},{signal});
    feature.addEventListener('pointerup',e=>{
      if(start?.pointerId!==e.pointerId)return;
      const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;
      start=null;
      swiped=Math.abs(dx)>32&&Math.abs(dx)>1.35*Math.abs(dy);
      if(swiped)show(index+(dx<0?1:-1));
      else schedule();
    },{signal});
    feature.addEventListener('click',e=>{if(swiped&&e.detail)e.preventDefault()},{signal});
    const observer=new IntersectionObserver(([entry])=>{
      inView=entry.intersectionRatio>=.25;
      if(!inView)finish?.();
      schedule();
    },{threshold:.25});
    observer.observe(feature);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)finish?.();schedule()},{signal});
    reduced.addEventListener('change',()=>{finish?.();setPaused(reduced.matches)},{signal});
    setPaused(paused);
    show(index,false);
    return ()=>{controller.abort();observer.disconnect();clearTimeout(timeout);finish?.()};
  }
  return {mount};
})();
