/* 伊顿联合广播电台。日期属于期次，读者的本机时钟不参与编排。 */
(() => {
  'use strict';
  const E=Eden, issues=E.broadcasts, $=id=>document.getElementById(id);
  E.header('radio',[['listen','生活短讯'],['editions','往期回听'],['search','短讯检索']]);
  const esc=E.esc, pad=E.pad, audio=$('audio'), panel=$('panel'), main=document.querySelector('main');
  const all=issues.flatMap(issue=>issue.tracks.map((track,i)=>({issue,track,i})));
  const byId=new Map(issues.map(it=>[it.id,it]));
  const stamp=issue=>{const [y,m,d]=issue.date;return '伊顿纪元 '+y+' 年 '+m+' 月 '+d+' 日'};
  const clock=s=>{const n=Math.max(0,Math.round(s||0));return pad(Math.floor(n/60))+':'+pad(n%60)};
  const sum=issue=>clock(issue.tracks.reduce((n,t)=>n+t.seconds,0));
  const address=(issue,i)=>'#listen/'+issue.id+'/'+(i+1);
  const icons={
    play:'<path d="M7 3.9v16.2L20 12z"/>',pause:'<path d="M5.5 4h4.7v16H5.5zm8.3 0h4.7v16h-4.7z"/>',
    previous:'<path d="M3.5 5H6v14H3.5zm4 7 12 7V5z"/>',next:'<path d="M18 5h2.5v14H18zM16.5 12l-12-7v14z"/>',
    sound:'<path d="M2 9h4l5-4v14l-5-4H2z"/><path d="M14 8q4 4 0 8m3-11q7 7 0 14" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    silent:'<path d="M2 9h4l5-4v14l-5-4H2z"/><path d="m15 9 6 6m-6 0 6-6" stroke="currentColor" stroke-width="1.8"/>',
    pin:'<path d="M12 22C9 18 4.5 14 4.5 9a7.5 7.5 0 0 1 15 0c0 5-4.5 9-7.5 13Z" stroke="currentColor" fill="none" stroke-width="1.8"/><circle cx="12" cy="9" r="2.7"/>'
  };
  const icon=k=>'<svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor" aria-hidden="true">'+icons[k]+'</svg>';
  const label=(el,title)=>{el.title=title;el.setAttribute('aria-label',title)};

  let issue=issues[0],index=0,current,view='',serial=0,playing=false,chain=true,frame=0;
  const canvas=document.querySelector('.wave canvas'), ctx=canvas.getContext('2d');
  let bars=[],lastWave=-1;
  const duration=()=>Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:current.seconds;
  function measure(){
    if(!current||!canvas.clientWidth)return;
    const scale=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(canvas.clientWidth*scale);canvas.height=Math.round(canvas.clientHeight*scale);
    const peaks=current.peaks.match(/../g).map(s=>parseInt(s,16)/255);
    const count=Math.min(peaks.length,Math.max(1,Math.round(canvas.clientWidth/4)));
    bars=Array.from({length:count},(_,i)=>{
      const k=peaks.length/count;
      return Math.max(...peaks.slice(Math.floor(i*k),Math.floor((i+1)*k)));
    });
    lastWave=-1;progress();
  }
  function progress(){
    const d=duration(),s=audio.currentTime||0,f=Math.min(1,s/d);
    $('seek').max=d;$('seek').value=s;
    const now=clock(audio.ended?d:Math.floor(s)),total=clock(d);
    if($('elapsed').textContent!==now)$('elapsed').textContent=now;
    if($('length').textContent!==total)$('length').textContent=total;
    $('seek').setAttribute('aria-valuetext',now+' / '+total);
    const w=canvas.width,h=canvas.height,gap=w/bars.length,last=Math.round(f*w);
    if(last===lastWave||!bars.length)return;
    lastWave=last;canvas.parentElement.style.setProperty('--head',(f*100)+'%');
    ctx.clearRect(0,0,w,h);
    bars.forEach((v,i)=>{
      const height=Math.max(h*.065,h*v*.86);
      ctx.fillStyle=(i+.5)*gap<=last?'#ff7938':'#dde2e4';
      ctx.fillRect(Math.round(i*gap),Math.round((h-height)/2),Math.max(1,Math.round(gap*.53)),Math.round(height));
    });
  }
  function tick(){progress();if(!audio.paused&&playing)frame=requestAnimationFrame(tick)}
  function visual(on){
    playing=on;
    document.body.classList.toggle('playing',on);
    $('play').innerHTML=icon(on?'pause':'play');
    label($('play'),on?'暂停':'播放');
    cancelAnimationFrame(frame);
    if(on)tick();
    for(const node of panel.querySelectorAll('[data-clip]')){
      const selected=node.dataset.clip===address(issue,index);
      node.classList.toggle('selected',selected);
      if(selected)node.setAttribute('aria-current','true');else node.removeAttribute('aria-current');
      label(node,(selected&&on?'暂停':'播放')+' · '+node.dataset.title);
    }
  }
  function error(message){
    $('error').hidden=!message;
    $('error').textContent=message;
  }
  function start(){
    const ticket=serial;
    error('');
    if(audio.error)audio.load();
    const request=audio.play();
    request?.catch(err=>{
      if(ticket!==serial||err.name==='AbortError')return;
      visual(false);
      error(err.name==='NotAllowedError'?'请按播放键收听本条短讯。':'录音暂时无法播放。可查阅上方文字，或按播放键重试。');
    });
  }
  function toggle(){
    if(!audio.paused){audio.pause();return}
    if(audio.ended)audio.currentTime=0;
    start();
  }
  function updateLead(){
    $('edition').textContent=issue.name;
    $('date').textContent=stamp(issue);$('time').textContent=issue.time;
    $('headline').textContent=current.title;
    $('headline').classList.toggle('long',current.title.length>10);
    $('story').textContent=current.body;
    $('place').innerHTML=icon('pin')+esc(current.place)+E.icon('go');
    $('place').href=E.entryURL(current.city);
    $('place').title='查阅'+current.place+'档案';
    $('topic').textContent=current.tag;
    $('position').textContent=pad(index+1)+' / '+pad(issue.tracks.length);
    const card=E.postcards?.find(c=>c.broadcast===issue.id+'/'+(index+1));
    const send=$('send-card');
    send.hidden=!card;
    if(card){
      send.href='../post/#send/card/'+card.key;
      send.innerHTML=E.symbol('post')+'写明信片'+E.icon('go');
      send.title='寄一张《'+card.title+'》';
    }else send.removeAttribute('href');
    $('expand').innerHTML='<span>'+esc(issue.name)+'　'+issue.time+'</span><strong>'+esc(current.title)+'</strong>';
    $('previous').disabled=index===0;
    $('next').disabled=index===issue.tracks.length-1;
    if('mediaSession' in navigator && 'MediaMetadata' in window){
      navigator.mediaSession.metadata=new MediaMetadata({title:current.title,artist:'伊顿联合广播电台',album:issue.name,artwork:[{src:E.image(current.photo,true),type:'image/jpeg'}]});
    }
    if(!E.prefersStill.matches && view==='listen')for(const n of [$('headline'),$('story')]){
      n.getAnimations().forEach(a=>a.cancel());
      n.animate([{opacity:.24,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
    }
  }
  function load(b,i){
    ++serial;audio.pause();issue=b;index=i;current=issue.tracks[i];error('');
    seekRequest=null;
    if(clipURL){URL.revokeObjectURL(clipURL);clipURL=''}
    audio.src='/eden-archive/gov/archive/radio/audio/'+current.audio;
    audio.load();updateLead();visual(false);measure();
  }
  function step(direction,force=false){
    const to=index+direction;
    if(to<0||to>=issue.tracks.length)return;
    const play=force||!audio.paused;
    load(issue,to);
    if(view==='listen')history.replaceState(history.state,'',address(issue,index));
    if(play)start();
  }
  $('previous').innerHTML=icon('previous');$('next').innerHTML=icon('next');
  $('previous').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('play').onclick=toggle;
  $('expand').onclick=()=>go(address(issue,index));
  audio.addEventListener('play',()=>visual(!audio.paused));
  audio.addEventListener('playing',()=>visual(true));
  audio.addEventListener('pause',()=>visual(false));
  audio.addEventListener('error',()=>{visual(false);error('暂时无法载入录音，请阅读本条文字或重新播放。')});
  audio.addEventListener('timeupdate',progress);
  audio.addEventListener('loadedmetadata',progress);
  audio.addEventListener('ended',()=>{
    if(chain&&index<issue.tracks.length-1)step(1,true);
    else {visual(false);progress()}
  });
  // 有些本地静态站只能返回整段录音。首次拖动时，改用可定位的本机副本。
  let seekRequest=null,clipURL='';
  $('seek').oninput=async()=>{
    const at=Number($('seek').value);
    if(seekRequest){seekRequest.at=at;return}
    if(clipURL||(audio.seekable.length&&audio.seekable.end(audio.seekable.length-1)>=at)){
      audio.currentTime=at;progress();return;
    }
    const pending=seekRequest={at};
    try{
      const response=await fetch(audio.src);
      if(!response.ok)throw Error('Audio unavailable');
      const blob=await response.blob();
      if(seekRequest!==pending)return;
      const resume=!audio.paused;
      clipURL=URL.createObjectURL(blob);
      audio.src=clipURL;
      audio.currentTime=pending.at;
      if(resume)start();
    }catch{
      if(seekRequest===pending)error('未能跳转，请重新播放本条短讯。');
    }finally{
      if(seekRequest===pending)seekRequest=null;
    }
  };
  function level(){
    const amount=audio.muted?0:Math.round(audio.volume*100);
    $('volume').value=amount;$('volume').style.setProperty('--volume',amount+'%');
    $('mute').innerHTML=icon(amount?'sound':'silent');label($('mute'),amount?'静音':'取消静音');
  }
  function mode(){
    $('chain').setAttribute('aria-pressed',String(chain));
    $('chain').title=chain?'本期连播已开启，点击改为单条播放':'单条播放，点击开启本期连播';
  }
  $('volume').oninput=()=>{audio.muted=false;audio.volume=Number($('volume').value)/100;level()};
  $('mute').onclick=()=>{if(audio.volume===0){audio.volume=.8;audio.muted=false}else audio.muted=!audio.muted;level()};
  $('chain').onclick=()=>{chain=!chain;mode()};
  audio.volume=.8;level();mode();
  audio.addEventListener('volumechange',level);
  new ResizeObserver(measure).observe(canvas);
  // Keep one audio element mounted when browsing other dates or searching for a clip.
  const stamps=(b)=>'<span class="timed">'+stamp(b)+'　'+b.time+'</span>';
  function row({issue:b,track:t,i},context=false){
    return '<button class="cut" type="button" data-clip="'+address(b,i)+'" data-title="'+esc(t.title)+'">'+
      (context?'':'<span class="counter">'+pad(i+1)+'</span>')+
      '<span class="crop"><img alt="" width="104" height="66" src="'+E.image(t.photo,true)+'" loading="lazy"></span>'+
      '<span class="copy"><small>'+esc(t.place)+'<i></i>'+esc(t.tag)+'</small><strong>'+esc(t.title)+'</strong>'+
      (context?stamps(b):'')+'</span><span class="seconds">'+clock(t.seconds)+'</span>'+
      '<span class="cut-play">'+icon('play')+'<i class="meter" aria-hidden="true"><b></b><b></b><b></b><b></b></i></span></button>';
  }
  function listen(){
    const latest=issue===issues[0];
    panel.innerHTML='<div class="section-heading"><h2>本期节目单</h2><span class="summary">'+issue.tracks.length+' 条　/　'+sum(issue)+'</span>'+
      '<a class="go" href="'+(latest?'#editions':address(issues[0],0))+'">'+(latest?'往期回听':'最新一期')+E.icon('arrow')+'</a></div>'+
      '<div class="cuts">'+issue.tracks.map((track,i)=>row({issue,track,i})).join('')+'</div>';
  }
  function editions(){
    const card=(b,n)=>{
      const chosen=b.tracks.find(t=>t.photo===81)||b.tracks.find(t=>!issues.slice(0,n).some(earlier=>earlier.tracks[0].photo===t.photo))||b.tracks[0];
      const pic=chosen.photo===81?81:n===0?80:chosen.photo;
      return '<a class="issue" href="'+address(b,0)+'"><div class="cover"><img src="'+E.image(pic,true)+'" alt=""><span>'+b.time+'</span></div>'+
        '<div class="caption">'+stampsNoTime(b)+'<h3>'+esc(b.name)+E.icon('arrow')+'</h3>'+
        '<p>'+b.tracks.map(t=>esc(t.place)).join('　')+'</p><small>'+b.tracks.length+' 条　 /　'+sum(b)+'</small></div></a>';
    };
    const stampsNoTime=b=>'<span class="timed">'+stamp(b)+'</span>';
    panel.innerHTML='<div class="section-heading"><h2>往期回听</h2><span class="summary">'+issues.length+' 期</span><a class="go" href="#search">'+E.icon('search')+'短讯检索</a></div>'+
      '<div class="issues">'+issues.map(card).join('')+'</div>';
  }
  const towns=new Map(all.map(({track:t})=>[t.city,t.place]));
  const categories=new Set(all.map(({track:t})=>t.tag));
  const plain=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s，。“”·、:：.\/-]/g,'');
  function matches(text,query){
    const source=plain(text);
    return query.trim().split(/\s+/).every(word=>{
      const token=plain(word);
      if(source.includes(token))return true;
      if(token.length<2)return false;
      // Allow missing characters within a phrase, never across the whole script.
      for(let left=source.indexOf(token[0]);left>=0;left=source.indexOf(token[0],left+1)){
        let p=left;
        for(let i=1;i<token.length && p!==-1;i++)p=source.indexOf(token[i],p+1);
        if(p>left&&p-left<token.length+5)return true;
      }
      return false;
    });
  }
  function find(){
    const params=new URLSearchParams(location.hash.split('?')[1]||'');
    const q=params.get('q')||'';
    let city=params.get('city')||'',tag=params.get('tag')||'';
    if(!towns.has(city))city='';
    if(!categories.has(tag))tag='';
    const filters=(name,title,pairs,active)=>'<div class="filters" role="group" aria-label="'+title+'"><strong>'+title+'</strong>'+
      [['','全部'],...pairs].map(([key,nameText])=>'<button type="button" data-'+name+'="'+esc(key)+'" aria-pressed="'+(active===key)+'">'+esc(nameText)+'</button>').join('')+'</div>';
    panel.innerHTML='<div class="section-heading find-head"><h2>短讯检索</h2><label class="searchbox">'+E.icon('search')+
      '<input type="search" id="query" aria-label="检索短讯" placeholder="搜索地点、日期或正文" value="'+esc(q)+'" maxlength="100"></label></div>'+
      filters('city','地点',towns,city)+filters('tag','类别',[...categories].map(t=>[t,t]),tag)+
      '<div id="amount" role="status"></div><div id="hits" class="cuts search-cuts"></div>';
    const search=save=>{
      const query=$('query').value;
      if(save){
        const p=new URLSearchParams();
        if(query)p.set('q',query);if(city)p.set('city',city);if(tag)p.set('tag',tag);
        history.replaceState(history.state,'','#search'+(p.size?'?'+p.toString():''));
      }
      const selected=all.filter(({issue:b,track:t})=>(!city||t.city===city)&&(!tag||t.tag===tag)&&
        matches([t.place,t.tag,t.title,t.body,stamp(b),b.date.map(pad).join('.'),b.time,b.name].join(' '),query));
      $('amount').textContent='共 '+selected.length+' 条短讯';
      $('hits').innerHTML=selected.length?selected.map(r=>row(r,true)).join(''):'<div class="nothing">未找到相符的短讯。<button type="button" id="clear">清除筛选</button></div>';
      if($('clear'))$('clear').onclick=()=>go('#search');
      visual(!audio.paused);
    };
    panel.querySelectorAll('.filters button').forEach(el=>el.onclick=()=>{
      window.edsPanel?.($('hits'),el);
      for(const b of el.parentElement.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===el));
      if('city' in el.dataset)city=el.dataset.city;
      else tag=el.dataset.tag;
      search(true);
    });
    $('query').oninput=()=>search(true);search(false);
  }
  function route(autoplay=false,restore=false){
    const paint=()=>renderRoute(autoplay,restore);
    if(!view||!window.edsTurn)paint();
    else window.edsTurn(paint);
  }
  function renderRoute(autoplay,restore){
    const [key,id,n]=location.hash.slice(1).split('?')[0].split('/');
    view=['editions','search'].includes(key)?key:'listen';
    const b=byId.get(id)||(!id&&issue?issue:issues[0]);
    const i=!n&&b===issue?index:(Number.isInteger(+n)&&+n>0&&+n<=b.tracks.length?+n-1:0);
    main.classList.toggle('browsing',view!=='listen');
    E.tab(view);
    if(!current||issue!==b||index!==i)load(b,i);
    ({listen,editions,search:find})[view]();
    visual(!audio.paused);
    document.title='伊顿联合广播电台 · '+({listen:'生活短讯',search:'短讯检索',editions:'往期回听'})[view];

    if(autoplay)start();
    if(restore)window.scrollTo({top:history.state?.top||0,behavior:'instant'});
    else window.scrollTo({top:0,behavior:'instant'});
    requestAnimationFrame(measure);
  }
  function go(hash,autoplay=false){
    if(hash==='#listen')hash=address(issue,index);
    history.replaceState({top:window.scrollY},'',location.href);
    if(hash!==location.hash)history.pushState({top:0},'',hash);
    route(autoplay);
    main.focus({preventScroll:true});
  }
  document.addEventListener('click',event=>{
    if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const btn=event.target.closest('[data-clip]');
    if(btn){
      const href=btn.dataset.clip;
      if(href===address(issue,index)){
        if(view!=='listen')go(href);
        toggle();return;
      }
      if(view==='listen'){
        const target=Number(href.split('/')[2])-1;
        step(target-index,true);
        if(document.querySelector('.deck').getBoundingClientRect().bottom<document.querySelector('header').offsetHeight+24)window.scrollTo({top:0,behavior:E.prefersStill.matches?'instant':'smooth'});
      }else go(href,true);
      return;
    }
    const link=event.target.closest('a[href^="#"]');
    if(link){event.preventDefault();go(link.hash)}
  });
  document.addEventListener('keydown',event=>{
    if(event.code==='Space'&&!event.repeat&&!event.target.closest('input,a,button,textarea,select,[contenteditable]')&&!event.ctrlKey&&!event.altKey&&!event.metaKey){event.preventDefault();toggle()}
  });
  history.scrollRestoration='manual';
  window.addEventListener('popstate',()=>route(false,true));
  window.addEventListener('pagehide',()=>{if(!audio.paused)audio.pause();history.replaceState({top:window.scrollY},'',location.href)});
  route(false,Boolean(history.state?.top));
})();

