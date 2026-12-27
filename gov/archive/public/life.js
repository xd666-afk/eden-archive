/* 居民服务与邮政共用的站名、统一授时及本机存根。外发地址不参与表单提交。 */
window.Life=(()=>{
  'use strict';
  const {esc,icon,pad}=Eden, $=(q,root=document)=>root.querySelector(q);
  const main=$('main'), DAY=EUT.day, HOUR=64*60, now=EUT.now;
  const midnight=s=>Math.floor(s/DAY)*DAY;
  const clock=s=>EUT.date(s).clock.slice(0,5);
  const date=s=>EUT.date(s).label;
  const short=s=>EUT.date(s).y===EUT.date(now()).y?date(s).split('年 ')[1]:date(s);
  const time=s=>date(s)+'　'+clock(s);
  const after=(s,n)=>midnight(s)+n*DAY;
  const town=id=>Object.hasOwn(Rail.places,id)?id:'landing';
  // 顺序与交通网的六城和沿线七站一致。末列供填写住址时参考。
  const local={
    landing:['站南廊邮局','站房南廊出口，电报局东侧','铁木河下层台地','钟楼西廊十二号'],
    harbor:['港池邮局','航运厅东廊与港池南廊交会处','客运东廊','海事学院西宿舍三号'],
    grain:['穗河邮局','站南长廊通往河港的首座坡台','穗河高台','农具街六号'],
    ridge:['坡台邮局','客站西口，通往住宅区的宽台上层','谷地北台','夜校坡七号'],
    west:['长峡邮局','站前广场雨棚南端，沿主街可到码头','长峡北岸','沿岸主街九号'],
    plain:['站北邮局','站北广场西侧，水站街街口','站北广场','水站街一号'],
    east:['西坡代办所','西侧站口通往老街的石阶下','西坡老街','西坡老街十号'],
    north:['林场代办所','站前林场路口，灰湖镇马车停靠处','林场路口','林场路三号'],
    lake:['南湾代办所','站舍背面，南湾养路所门前','南湾养路所','湖湾小街六号'],
    gorge:['桥头代办所','背风候车室外侧，东栅门前','桥头站舍','峡口工区二号'],
    mesa:['河滩代办所','站前南侧石墙下，集市马车等候处','南台面','河滩集市八号'],
    water:['集市代办所','站牌东面，通往水站集市的东棚','水站集市','东棚四号'],
    shed:['道口代办所','旧道口与工棚集市之间的砖房','老道口','榨油坊街五号']
  };
  const office=id=>Rail.name(town(id))+local[town(id)][0];
  const hub=id=>Rail.ids.slice(0,6).includes(id);
  const photo=id=>['east','water','shed'].includes(id)?'../archive/transport/'+id+'.webp':Eden.image(Rail.places[town(id)][3]);
  const options=(list,value)=>list.map(([k,t])=>`<option value="${esc(k)}"${String(k)===String(value)?' selected':''}>${esc(t)}</option>`).join('');
  const towns=(value,withOffice=false)=>options(Rail.ids.map(id=>[id,withOffice?office(id):Rail.name(id)]),value);
  const choices=(name,label,html,extra='')=>`<label class="field"><span>${label}</span><select name="${name}" ${extra}>${html}</select></label>`;
  const field=(name,label,val='',placeholder='',max=40,extra='required')=>`<label class="field"><span>${label}</span><input name="${name}" value="${esc(val)}" maxlength="${max}" placeholder="${esc(placeholder)}" ${extra}></label>`;
  const area=(name,label,val,placeholder,max=300,required=true)=>`<label class="field wide"><span>${label}</span><textarea rows="4" name="${name}" maxlength="${max}" placeholder="${esc(placeholder)}" ${required?'required':''}>${esc(val)}</textarea></label>`;
  const act=(href,text,style='',symbol='arrow')=>`<a class="act ${style}" href="${href}">${text}${symbol?icon(symbol):''}</a>`;
  const link=(href,text,ic='arrow')=>`<a class="inline" href="${href}">${text}${icon(ic)}</a>`;
  const back=(path,text)=>`<a class="return" href="${path}">${icon('back')}${text}</a>`;
  const data=(pairs,cls='')=>`<dl class="facts ${cls}">${pairs.filter(Boolean).map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
  const blank=(title,detail,action)=>`<div class="blank"><h2>${title}</h2><p>${detail}</p>${action}</div>`;
  const storage='eden.life.v1.', emergency=new Map();
  function read(key,otherwise=null){
    if(emergency.has(key))return emergency.get(key);
    try{return JSON.parse(localStorage.getItem(storage+key))??otherwise}catch{return otherwise}
  }
  function save(key,value){
    try{
      if(value===null)localStorage.removeItem(storage+key);
      else localStorage.setItem(storage+key,JSON.stringify(value));
      emergency.delete(key);
      return true;
    }catch{
      emergency.set(key,value);
      return false;
    }
  }
  function list(key){
    const v=read(key,[]);
    return Array.isArray(v)?v.filter(r=>r&&typeof r.id==='string'&&Number.isFinite(r.created)):[];
  }
  const find=(key,id)=>list(key).find(row=>row.id===id);
  function put(key,row){
    const next=list(key).filter(x=>x.id!==row.id);
    next.unshift(row);
    return save(key,next);
  }
  function erase(key,id){return save(key,list(key).filter(x=>x.id!==id))}
  const profile=()=>read('profile')||{};
  function number(prefix,location){
    const n=now(),day=EUT.date(n);
    const tail=crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(7,'0').slice(-6);
    return prefix+'-'+Rail.code(town(location))+'-'+day.y+String(day.n+1).padStart(3,'0')+'-'+tail;
  }
  function notice(){
    return emergency.size?'<p class="storage-note" role="alert">当前浏览器无法保存新记录。离开此页前，请下载需要保留的回执。</p>':'';
  }
  let alertTimeout;
  function toast(text){
    const n=$('.notice');n.hidden=false;n.textContent=text;
    clearTimeout(alertTimeout);alertTimeout=setTimeout(()=>n.hidden=true,3400);
  }
  function confirm(title,desc,button,run){
    const box=$('#confirm-action');
    $('#confirm-title').textContent=title;$('p',box).textContent=desc;
    $('button[value=ok]',box).textContent=button;
    box.returnValue='';
    box.onclose=()=>{if(box.returnValue==='ok')run()};
    box.showModal();
  }
  const note='资料只保存在当前浏览器。请填写伊顿化名和当地地址，勿填真实个人信息。';
  const bar=()=>`<div class="service-clock"><i></i><span>伊顿纪元 <b data-date></b></span><time data-clock></time><span>EUT</span></div>`;
  const title=(code,name,aux='')=>`<div class="titlebar"><div><div class="serial">${code}</div><h1>${name}</h1></div>${aux||bar()}</div>`;
  const steps=(labels,n)=>`<ol class="steps">${labels.map((l,i)=>`<li${i===n?' aria-current="step"':''} class="${i<n?'done':''}"><b>${i<n?icon('check'):pad(i+1)}</b>${l}</li>`).join('')}</ol>`;
  const formData=form=>Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,String(v).trim()]));
  function valid(form){
    for(const el of form.querySelectorAll('input[required],textarea[required]')){
      if(el.disabled||el.type==='radio'||el.type==='checkbox')continue;
      el.setCustomValidity(!el.value.trim()?'请填写此栏。':'');
    }
    return form.reportValidity();
  }
  document.addEventListener('input',e=>e.target.setCustomValidity?.(''));
  const actions=(label='核对内容')=>`<div class="actions"><button class="act" type="submit">${label} ${icon('arrow')}</button><button type="button" class="inline" data-save>保存草稿</button></div>`;
  const files=(id,copy='复制编号')=>`<div class="actions slip-tools"><button class="act" data-paper>下载副联 ${icon('down')}</button><button class="act ghost" data-print>打印</button><button class="inline" data-copy="${esc(id)}">${copy}</button></div>`;
  function download(name,contents,type){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([contents],{type}));
    a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
  function installSlip(label,number,pairs,art=''){
    const btn=$('[data-paper]');
    if(!btn)return;
    btn.onclick=()=>{
      // Saved copies contain no requests, scripts or references to local storage.
      const body=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(label)} · ${esc(number)}</title>
      <style>body{color:#18262e;background:#e9ebe6;margin:auto;max-width:700px;padding:6vw 5vw;font:16px/1.65 system-ui,sans-serif;overflow-wrap:anywhere}header{border-block:6px solid #18262e;padding-block:16px}h1{margin:0}small{letter-spacing:.1em}dt{font-weight:bold}dd{margin:0;white-space:pre-line}dl div{border-bottom:1px solid #7b888c;padding:10px 0;display:grid;grid-template-columns:27% 1fr;gap:12px}svg{display:block;width:min(100%,370px);margin:1em 0}b{font-family:monospace}</style>
      <header><small>EDEN　/　居民服务　·　电子副联</small><h1>${esc(label)}</h1><b>${esc(number)}</b></header>${art}${data(pairs)}<small>伊顿纪元　/　${time(now())} EUT　导出</small></html>`;
      download(number+'.html',body,'text/html;charset=utf-8');
    };
    $('[data-print]').onclick=()=>window.print();
  }
  document.addEventListener('click',async e=>{
    const btn=e.target.closest('button[data-copy]');
    if(!btn)return;
    try{await navigator.clipboard.writeText(btn.dataset.copy);toast('编号已复制')}
    catch{const el=document.createElement('input');el.value=btn.dataset.copy;el.readOnly=true;el.setAttribute('aria-label','可复制编号');btn.replaceWith(el);el.select()}
  });
  function timeline(events,instant=now()){
    const current=events.findLastIndex(e=>e[0]<=instant);
    return `<ol class="timeline">${events.map(([when,what,where],i)=>`<li class="${i<current?'passed':i===current?'current':'future'}" ${i===current?'aria-current="step"':''}><time>${short(when)}　${clock(when)}</time><strong>${esc(what)}</strong>${where?'<small>'+esc(where)+'</small>':''}</li>`).join('')}</ol>`;
  }
  function run(site,nav,view){
    const name=site==='post'?'伊顿邮政局':'伊顿居民服务网';
    Eden.header(site,nav);
    let tick=null,rev=0;
    function update(){
      const s=now(),d=EUT.date(s);
      document.querySelectorAll('[data-date]').forEach(e=>{if(e.textContent!==d.label)e.textContent=d.label});
      document.querySelectorAll('[data-clock]').forEach(e=>e.textContent=d.clock);
      tick?.(s);
    }
    function route({keepPosition=false,focusTarget,oldURL}={}){
      const y=keepPosition?scrollY:0;
      tick=null;
      const [key,id,extra]=location.hash.slice(1).split('/');
      const n=++rev;
      Eden.change(()=>{
        if(n!==rev)return;
        const page=view(key||nav[0][0],id,extra);
        Eden.tab(page.tab);document.title=page.title+' · '+name;
        main.innerHTML=notice()+page.html;
        tick=page.init?.()||null;update();
        if(focusTarget)queueMicrotask(()=>$(focusTarget)?.focus({preventScroll:true}));
      },'view',{y,from:oldURL});
    }
    addEventListener('hashchange',route);
    addEventListener('pageshow',e=>{if(e.persisted)route()});
    addEventListener('storage',e=>{
      // 跨页同步列表，不覆盖正在编辑、核对或查询的内容。
      if(!e.key?.startsWith(storage)||main.querySelector('form[data-editor],#book,#submit-case')||
         $('#confirm-action').open||$('.lookup:focus-within'))return;
      const changed=e.key.slice(storage.length),page=location.hash.slice(1).split('/')[0];
      if(site==='post'&&!['mail','profile','post-draft'].includes(changed))return;
      if(site==='services'&&['mail','post-art','post-draft'].includes(changed))return;
      if(changed.startsWith('draft.')&&page!=='cases')return;
      if(changed==='post-draft'&&(page==='item'||page==='offices'||page==='track'||(e.oldValue&&e.newValue)))return;
      route({keepPosition:true});
    });
    setInterval(update,1000);
    route();
    return route;
  }
  return {main,$,now,DAY,HOUR,midnight,after,clock,date,short,time,local,town,office,hub,photo,options,towns,choices,field,area,act,link,back,data,blank,read,save,list,find,put,erase,profile,number,toast,confirm,note,bar,title,steps,formData,valid,actions,files,installSlip,timeline,run};
})();
