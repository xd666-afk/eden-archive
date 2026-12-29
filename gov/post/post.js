/* 伊顿邮政局 · 所有邮单与时间推演均在当前浏览器内完成。 */
(()=>{
 'use strict';
 const C=Life,R=PostRoutes,A=Printwork;
 const {main,$,town,office,local,now,DAY,HOUR,midnight,clock,date,short,time,act,link,back,field,choices,options,data,steps}=C;
 const {icon,esc,pad}=Eden;
 const nav=[['home','邮政首页'],['send','填写邮单'],['track','邮件查询'],['offices','邮局网点'],['mail','我的邮单']];
 const getDraft=()=>C.read('post-draft');
 const inbox=()=>C.list('mail');
 const who=()=>town(C.profile().town||C.read('place'));
 const price=n=>`<span class="cost"><svg viewBox="0 0 26 24" role="img" aria-label="金额" fill="currentColor"><path d="M9 2h16l-2 4H12l-2 4h11l-2 4H8l-2 4h17l-2 4H0L4 14H1l2-4h3Z"/></svg>${Rail.money(n)}</span>`;
 const unitList=Object.keys(R.weightUnits).map(x=>[x,x]);
 const stamp=k=>Object.hasOwn(A.editions,k)?k:'rail';
 const direction=d=>Rail.name(d.from)+' → '+Rail.name(d.to);
 const recipient=d=>d.drop==='desk'?office(d.to)+'　自取':Rail.name(d.to)+'　'+d.destination;
 const accepted=d=>d.take==='door'?'上门揽收':'到局交寄';
 const goods=d=>R.kinds[d.kind]+(d.kind==='parcel'?' · '+R.units(R.weight(d)):'');
 function switcher(name,curr,items){
   return items.map(([k,t,x])=>`<label><input type="radio" name="${name}" value="${k}" ${k===curr?'checked':''}><span><strong>${t}</strong>${x?'<small>'+x+'</small>':''}</span></label>`).join('');
 }
 function postArt(from,at,k){
   return `<div class="philately" aria-hidden="true"><div class="stamp-back"></div>${A.stamp(k)}${A.postmark(from,at)}</div>`;
 }
 function finder(){
   return `<form class="lookup" autocomplete="off"><label for="tracking">邮件查询</label><div><input type="search" id="tracking" placeholder="输入本机邮单号" maxlength="36" required><button aria-label="查询邮件">${icon('search')}</button></div><p role="status" hidden></p></form>`;
 }
 function bindFinder(){
   const f=$('.lookup');
   f.onsubmit=e=>{
     e.preventDefault();
     const q=$('#tracking').value.trim().toUpperCase().replace(/[\s-]/g,'');
     const r=inbox().find(row=>row.id.replace(/-/g,'')===q);
     if(r)location.hash='item/'+r.id;
     else{const msg=$('p',f);msg.hidden=false;msg.textContent='当前浏览器中未找到该邮单，请核对副联上的编号。'}
   };
   f.oninput=()=>$('p',f).hidden=true;
 }
 function trainList(id){
   const next=R.nextTrains(id);
   return `<div class="departures">${next.map(t=>`<div><b>${t.no}</b><span>${t.line}</span><strong>${Rail.name(t.to)}方向</strong><time>${R.rangeLabel(t.at)}</time></div>`).join('')}</div>`;
 }
 function home(){
   const id=who(),t=now(),d=getDraft(),k=stamp(C.read('post-art')||({harbor:'port',west:'port',landing:'rail',plain:'city'})[id]);
   const recent=inbox().slice(0,2);
   return {tab:'home',title:'邮政首页',html:`
    <div class="masthead postal"><div class="wrap wide-hero">
     <div class="opening"><div class="serial">北地邮路　 /　 13 个收寄网点</div>
      <h1>伊顿邮政局</h1>
      <p>信函、明信片与包裹收寄</p>
      <div class="actions">${act('#send',d?'续填邮单':'填写邮单')}${link('#send/card','写明信片')}</div>
     </div>
     <div class="postal-art">${postArt(id,t,k)}</div>
     <div class="stamp-switch" aria-label="北地纪念邮票">${Object.keys(A.editions).map((v,i)=>`<button aria-pressed="${k===v}" data-plate="${v}" aria-label="${A.editions[v][0]}纪念邮票">${pad(i+1)}</button>`).join('')}</div>
    </div></div>
    <div class="wrap counter-home">
     <div class="postal-strip">${finder()}${C.bar()}</div>
     ${Postcard.preview()}
     <div class="post-columns">
      <section><div class="section-cap"><h2>近期发车</h2>${link('#offices/'+id,office(id),'locate')}</div>
       ${trainList(id)}<p class="muted">按铁路运行图列出。本局封发后，邮袋随可接续的班次转运。</p></section>
      <section><div class="section-cap"><h2>我的邮单</h2>${link('#mail','全部邮单')}</div>
       ${recent.length?rows(recent):`<div class="first-post"><div class="tiny-stamp">${A.stamp('city')}</div><div><b>还没有交寄记录</b><p>填好邮单后，可以在这里查进度、下载副联。</p>${link('#offices/'+id,'查找邮局','locate')}</div></div>`}</section>
     </div>
    </div>`,init(){
      bindFinder();
      for(const btn of main.querySelectorAll('[data-plate]'))btn.onclick=()=>{
        const active=btn.dataset.plate;
        if(btn.getAttribute('aria-pressed')==='true')return;
        main.querySelectorAll('[data-plate]').forEach(el=>el.setAttribute('aria-pressed',String(el===btn)));
        C.save('post-art',active);
        $('.postal-art').innerHTML=postArt(id,now(),active);
      };
      let minute=Math.floor(t/60);
      return s=>{if(Math.floor(s/60)!==minute){minute=Math.floor(s/60);$('.departures').outerHTML=trainList(id)}};
    }};
 }
 function starting(from,door=false){
   const min=R.earliest(from,door)+16*60;
   const round=midnight(min)+Math.ceil((min-midnight(min))/(16*60))*16*60;
   return R.available(round,from,door)?R.earliest(from,door,round):round;
 }
 function initDraft(route,design){
   const me=C.profile(),prior=getDraft()||{};
   const from=Rail.ids.includes(route)?route:town(prior.from||who());
   const d={sender:me.alias||'',origin:me.address||'',receiver:'',to:from==='plain'?'landing':'plain',destination:'',
     take:'desk',drop:'desk',method:'signed',kind:'letter',weight:'1',unit:'锭',item:'',letter:'',stamp:stamp(C.read('post-art')),...prior,from};
   if(route==='card'){
     d.kind='card';
     if(Postcard.find(design))d.design=design;
   }
   if((prior.from||me.town)!==from)d.origin=from===me.town?me.address||'':'';
   if(!C.hub(from))d.take='desk';
   if(!C.hub(d.to))d.drop='desk';
   if(!d.when||R.available(d.when,from,d.take==='door'))d.when=starting(from,d.take==='door');
   return d;
 }
 function dateOptions(t){
   return options(Array.from({length:40},(_,i)=>{const dt=midnight(now())+i*DAY;return [dt,(i===0?'今日　':i===1?'明日　':'')+date(dt)]}),midnight(t));
 }
 const ticks=(max,current)=>options(Array.from({length:max},(_,i)=>[i,pad(i)]),current);
 function itinerary(p){
   return `<div class="journey">${p.local?'<div><b>同站投递</b><small>由本站投递班接送</small></div>':p.legs.map(l=>`<div><b>${l.no}　${Rail.name(l.from)} → ${Rail.name(l.to)}</b><small>${R.rangeLabel(l.dep)} 发　/　${R.rangeLabel(l.arr)} 到</small></div>`).join('')}</div>`;
 }
 function estimate(d,p){
   return `<div class="section-cap"><h2>邮路与资费</h2><small>预估</small></div>
     <h3 class="mail-pair">${direction(d)}</h3>
     ${data([['交寄',R.rangeLabel(p.at)],['封发',R.rangeLabel(p.seal)]])}
     ${itinerary(p)}
     <div class="arrival"><span>${d.drop==='desk'?'预计可取':'预计投递'}</span><strong>${R.rangeLabel(p.delivered)}</strong></div>
     <div class="fee-list">${p.items.map(([k,n])=>`<div><span>${k}</span>${price(n)}</div>`).join('')}</div>
     <div class="sum"><b>合计</b>${price(p.fee)}</div>
     <p class="muted">按公制与铁路运行图估算。不扣款，邮路按统一授时推演。</p>`;
 }
 const fill=(k,t)=>`<strong class="part"><small>${k}</small>${t}</strong>`;
 function send(route,design){
   const d=initDraft(route,design),v=d.when;
   return {tab:'send',title:'填写邮单',html:`<div class="wrap workspace">
    <div class="post-editor-head">${C.title('邮政局　 /　 交寄','填写邮单')}${steps(['填写邮单','核对邮路','收取副联'],0)}</div>
    <form id="mailform" data-editor autocomplete="off" novalidate>
     <fieldset class="radios type-select"><legend>邮件种类</legend>${switcher('kind',d.kind,Object.entries(R.kinds))}</fieldset>
     ${Postcard.chooser(d)}
     <div class="split">
      <div class="segments">
       <div class="helper"><p>${C.note}</p><div><button type="button" class="inline" id="example">填入示例</button><button type="button" class="inline" id="clean">重填</button></div></div>
       <section class="block">${fill('01','寄件人')}
        <div class="fields">${field('sender','寄件人称呼',d.sender,'伊顿化名',24)}${choices('from','交寄邮局',C.towns(d.from,true))}
        ${field('origin','寄件地址',d.origin,local[d.from][3],60)}
        ${choices('take','交寄方式',options([['desk','到局交寄'],['door','上门揽收']],d.take))}</div>
        <p class="muted" id="origin-hint"></p>
       </section>
       <section class="block">${fill('02','收件人')}
        <div class="fields">${field('receiver','收件人称呼',d.receiver,'收件人化名',24)}${choices('to','收件邮局',C.towns(d.to,true))}
        ${choices('drop','收件方式',options([['desk','到局自取'],['door','投递到址']],d.drop))}
        ${field('destination','投递地址',d.destination,local[d.to][3],60)}</div><p class="muted" id="dest-hint"></p>
       </section>
       <section class="block">${fill('03','邮件内容')}
        <div class="fields" id="parcel-fields">
        ${field('item','内件品名',d.item,'如绒草挎包',36)}
        <div class="mass"><label class="field"><span>质量</span><input name="weight" type="number" min="1" max="128" step="1" required value="${esc(d.weight)}"></label>
        ${choices('unit','单位',options(unitList,d.unit))}</div>
        <p class="muted wide">请以整数填写。每件限 2 束，1 束合 8 锭，1 锭合 8 块。 ${link('../measure/#standards/mass','对照公制','go')}</p></div>
        <div id="letter-fields">${C.area('letter','留言（选填）',d.letter,'在这里写下要寄出的文字。',480,false)}</div>
        <fieldset class="radios art-options"><legend>纪念邮票</legend>${switcher('stamp',stamp(d.stamp),Object.entries(A.editions).map(([k,[name]])=>[k,A.stamp(k),name]))}</fieldset>
        <button class="inline" type="button" id="check-back" hidden>预览留言面 ${icon('go')}</button>
       </section>
       <section class="block">${fill('04','寄送方式与时间')}
        <fieldset class="radios modes"><legend>寄送方式</legend>${switcher('method',d.method,Object.entries(R.methods).map(([k,a])=>[k,a[0],a[1]]))}</fieldset>
        <div class="datetime"><label class="field"><span>交寄日期</span><select name="day">${dateOptions(v)}</select></label><label class="field"><span>时</span><select name="hour">${ticks(24,Math.floor(v%DAY/HOUR))}</select></label><label class="field"><span>分</span><select name="minute">${ticks(64,Math.floor(v/60)%64)}</select></label></div>
        <div class="helper"><p id="hours"></p><button type="button" class="inline" id="soon">最近可寄</button></div>
       </section>
       <p class="error-text" role="alert" hidden></p>
       <div class="form-end">${C.actions('核对邮单')}</div>
      </div>
      <aside class="stationery" id="estimate" aria-live="polite"></aside>
     </div>
    </form></div>`,init:bindSend};
 }
 function bindSend(){
   const f=$('#mailform'),e=f.elements,updateCard=Postcard.bind(f);
   const get=()=>{
     const d=C.formData(f);
     d.when=Number(d.day)+Number(d.hour)*HOUR+Number(d.minute)*60;
     delete d.hour;delete d.minute;delete d.day;
     return d;
   };
   function setWhen(s){
     e.day.innerHTML=dateOptions(s);
     e.hour.value=Math.floor(s%DAY/HOUR);e.minute.value=Math.floor(s/60)%64;
   }
   function update(origin,remember=true){
     const a=e.from.value,b=e.to.value;
     const parcel=e.kind.value==='parcel';
     for(const [ctl,place] of [[e.take,a],[e.drop,b]]){
       ctl.options[1].disabled=!C.hub(place);
       if(!C.hub(place))ctl.value='desk';
     }
     const door=e.take.value==='door',dest=e.drop.value==='door';
     e.destination.disabled=!dest;e.destination.closest('label').hidden=!dest;
     e.origin.placeholder=local[a][3];e.destination.placeholder=local[b][3];
     $('#origin-hint').textContent=door?'按交寄地址上门，须提前 32 分预约。':local[a][1]+'。'+(C.hub(a)?'':'沿线代办所仅受理窗口交寄。');
     $('#dest-hint').textContent=dest?'由收件邮局投递班送到所填地址。':office(b)+'　/　'+local[b][1]+(C.hub(b)?'':'。本所仅提供到局自取。');
     if(origin===e.from||origin===e.take){
       if(R.available(get().when,a,door))setWhen(starting(a,door));
     }
     $('#parcel-fields').hidden=!parcel;$('#letter-fields').hidden=parcel;
     for(const key of ['item','weight','unit'])e.namedItem(key).disabled=!parcel;
     e.letter.disabled=parcel;
     e.weight.max=128/R.weightUnits[e.unit.value];
     $('#hours').textContent=(door?'揽收':'窗口')+'时段　'+R.hours(a,door)+'　/　每时 64 分';
     $('#card-designs').disabled=e.kind.value!=='card';
     const d=get();
     updateCard(d,origin);
     const warn=R.available(d.when,a,door)||(parcel&&(!Number.isInteger(Number(d.weight))||Number(d.weight)<1||R.weight(d)>128)?'请核对质量。按整块、整锭或整束填写，每件限 2 束。':'');
     const msg=$('.error-text');msg.hidden=!warn;msg.textContent=warn;
     $('#estimate').innerHTML=warn?`<h2>邮路与资费</h2><p class="error-text">${esc(warn)}</p>`:estimate(d,R.plan(d));
     if(remember)C.save('post-draft',d);
     return d;
   }
   f.oninput=ev=>update(ev.target);
   f.onchange=ev=>update(ev.target);
   $('#soon').onclick=()=>{setWhen(R.earliest(e.from.value,e.take.value==='door'));update()};
   $('#example').onclick=()=>{
     const fill=()=>{
       for(const el of f.querySelectorAll('input,textarea'))el.setCustomValidity('');
       e.sender.value='林澄';e.origin.value='钟楼西廊十二号';e.from.value='landing';e.receiver.value='秦宁';e.to.value='plain';e.destination.value='水站街一号';e.take.value='desk';e.drop.value='door';
       if(e.kind.value==='parcel'){e.namedItem('item').value='绒草挎包';e.weight.value=1;e.unit.value='锭'}
       else e.letter.value='站前的钟修好了。等下一列南麓线到站，记得来信。';
       setWhen(starting('landing'));update();C.toast('已填入登陆城寄往南原的示例');
     };
     if(e.receiver.value||e.letter.value||e.namedItem('item').value)C.confirm('填入示例？','寄收地址与内件信息将改用示例内容。','填入',fill);
     else fill();
   };
   $('#clean').onclick=()=>C.confirm('重新填写邮单？','本张草稿会被清除，已登记的邮单会保留。','重新填写',()=>{
     C.save('post-draft',null);if(location.hash==='#send')refresh();else location.hash='send';
   });
   $('[data-save]').onclick=()=>C.toast(C.save('post-draft',get())?'已保存到我的邮单':'当前只能暂存，请勿关闭页面');
   f.onsubmit=ev=>{
     ev.preventDefault();
     const d=update();
     if(!C.valid(f))return;
     if(R.available(d.when,d.from,d.take==='door')){e.hour.focus();return}
     if(!$('.error-text').hidden)return;
     C.save('post-draft',d);location.hash='review';
   };
   update(null,false);
   let minute=Math.floor(now()/60);
   return s=>{if(Math.floor(s/60)!==minute){minute=Math.floor(s/60);update(null,false)}};
 }
 function mailFacts(d,p){
   const card=d.kind==='card'&&Postcard.find(d.design);
   return [['寄件人',d.sender],['寄件地址',Rail.name(d.from)+'　'+d.origin],['收件人',d.receiver],['收件地点',recipient(d)],['邮件',goods(d)+'　/　'+R.methods[d.method][0]],card?['明信片图案',card.title+'　/　'+card.style]:null,d.kind==='parcel'?['内件',d.item]:d.letter?['留言',d.letter]:null,['交寄方式',accepted(d)+'　/　'+office(d.from)],['预约时间',time(p.at)],['预计封发',time(p.seal)],...p.legs.map(l=>[l.no,Rail.name(l.from)+' → '+Rail.name(l.to)+'　'+time(l.dep)+' — '+time(l.arr)]),[d.drop==='desk'?'预计可取':'预计投递',time(p.delivered)],['预估邮资',Rail.money(p.fee)]];
 }
 function cover(d,p,num=''){
   return `${Postcard.front(d)}<section class="cover paper">
     <div class="cover-top"><div><b>伊顿邮政</b><small>EDEN POST　 /　 ${esc(Rail.code(d.from))} — ${esc(Rail.code(d.to))}</small></div><div class="frank">${A.stamp(stamp(d.stamp))}${A.postmark(d.from,p.at)}</div></div>
     <div class="to"><small>收件人　 /　 TO</small><h2>${esc(d.receiver)}</h2><p>${esc(recipient(d))}</p></div>
     ${d.kind==='card'&&d.letter?`<div class="card-note">${esc(d.letter)}</div>`:''}
     <div class="from">寄　${esc(d.sender)}　 /　 ${Rail.name(d.from)}　${esc(d.origin)}</div>
     <div class="stub"><span>${goods(d)}　/　${R.methods[d.method][0]}</span><b>${esc(num)||'核对联'}</b></div></section>`;
 }
 function review(){
   const d=getDraft();
   if(!d?.sender||!d.receiver||!d.origin||!Number.isSafeInteger(d.when)||!Rail.ids.includes(d.to)||!Rail.ids.includes(d.from)||
     !Object.hasOwn(R.methods,d.method)||!Object.hasOwn(R.kinds,d.kind)||
     !(d.take==='desk'||(d.take==='door'&&C.hub(d.from)))||
     !(d.drop==='desk'||(d.drop==='door'&&C.hub(d.to)&&d.destination))||
     (d.kind==='parcel'&&(!d.item||!Number.isInteger(Number(d.weight))||!Object.hasOwn(R.weightUnits,d.unit)||R.weight(d)<1||R.weight(d)>128))
   )return missing('send');
   const p=R.plan(d);
   const details=mailFacts(d,p).filter(row=>row&&['内件','留言','交寄方式','预约时间','收件地点'].includes(row[0]));
   return {tab:'send',title:'核对邮路',html:`<div class="wrap workspace">
    ${back('#send','修改邮单')}${C.title('邮政局　 /　 交寄','核对邮路')}${steps(['填写邮单','核对邮路','收取副联'],1)}
    <div class="split review-mail"><div class="segments">
    ${cover(d,p)}
    <section class="block">${data(details)}<p class="muted">确认后生成本机副联，交寄前可从「我的邮单」撤销预约。本站不会扣款或向外发送邮件。</p></section>
    <p hidden class="error-text" role="alert"></p><div class="actions"><button class="act" id="book">确认交寄 ${icon('check')}</button>${link('#send','返回修改','back')}</div></div>
    <aside class="stationery">${estimate(d,p)}</aside></div></div>`,init(){
      $('#book').onclick=()=>{
        const issue=R.available(d.when,d.from,d.take==='door');
        if(issue||JSON.stringify(getDraft())!==JSON.stringify(d)){
          $('.error-text').hidden=false;$('.error-text').textContent=issue||'草稿有变动，请返回填写页重新核对。';return;
        }
        $('#book').disabled=true;
        const row={id:C.number('EP',d.from),created:now(),d,plan:p};
        C.put('mail',row);C.save('post-draft',null);
        location.replace('#item/'+row.id);
      };
    }};
 }
 function rows(items){
   return `<div class="records">${items.map(r=>`<a href="#item/${esc(r.id)}"><div><small>${esc(r.id)}　/　${short(r.plan.at)}</small><strong>${direction(r.d)}　·　${esc(r.d.receiver)}</strong></div><span data-state="${esc(r.id)}">${R.state(r)}</span>${icon('arrow')}</a>`).join('')}</div>`;
 }
 function missing(tab){
   const pending=tab==='send';
   return {title:pending?'填写邮单':'邮件查询',tab,html:`<div class="wrap workspace">${C.blank(pending?'请先填写邮单':'未找到这张邮单',pending?'请核对寄收双方、内件及交寄时间。已登记的邮单可在「我的邮单」查看。':'邮单仅保存在登记时使用的浏览器。',act(pending?'#send':'#mail',pending?'填写邮单':'查看我的邮单'))}</div>`};
 }
 function list(tab,which){
   const all=inbox(),draft=getDraft(),track=tab==='track',title=track?'邮件查询':'我的邮单';
   const why=r=>r.cancelled?'cancelled':r.received?'received':'active';
   const filters={all:'全部',active:'待办与在途',received:'已签收',cancelled:'已撤销'};
   const group=Object.hasOwn(filters,which)?which:'all';
   const show=all.filter(r=>group==='all'||why(r)===group);
   return {title,tab,html:`<div class="wrap workspace narrow-work">
    ${C.title('邮政局　 /　 行程记录',title)}
    ${track?`<div class="search-band">${finder()}</div><p class="muted">查询已在本机登记的邮单。交寄和转运时刻按运行图推演。</p>`:''}
    ${!track&&draft?`<div class="draft-row"><span><b>未交寄草稿</b>　${direction(draft)}</span>${link('#send','继续填写')}<button class="inline" id="discard">删除草稿</button></div>`:''}
    <div class="section-cap"><h2>${track?'近期邮单':'交寄记录'}</h2>${link('#send','填写邮单')}</div>
    ${!track?`<nav class="subnav" aria-label="邮单状态">${Object.entries(filters).map(([k,v])=>`<a href="#mail/${k}" ${k===group?'aria-current="true"':''}>${v}</a>`).join('')}</nav>`:''}
    ${show.length?rows(show):C.blank(all.length?'此分类暂无邮单':'还没有交寄记录','登记后的邮单可在这里查看邮路、下载副联。',act('#send','填写邮单'))}
    ${!track?'<p class="muted">邮单与草稿仅保存在当前浏览器。若需留存，请下载副联。</p>':''}</div>`,init(){
      if(track)bindFinder();
      if($('#discard'))$('#discard').onclick=()=>C.confirm('删除草稿？','此操作不会影响已经登记的邮单。','删除',()=>{C.save('post-draft',null);refresh()});
      return s=>{for(const el of main.querySelectorAll('[data-state]'))el.textContent=R.state(all.find(r=>r.id===el.dataset.state),s)};
    }};
 }
 function item(id){
   const r=C.find('mail',id);
   if(!r)return missing('track');
   const {d,plan:p}=r;
   const when=now(),canCancel=!r.cancelled&&when<p.at,canReceive=!r.cancelled&&!r.received&&when>=p.delivered;
   return {tab:'mail',title:'邮单副联',html:`<div class="wrap workspace">
     ${back('#mail','我的邮单')}${C.title('邮政局　 /　 '+esc(r.id),r.cancelled?'交寄已撤销':'邮单副联')}
     <div class="split"><div class="segments">
       <div class="specimen">${cover(d,p,r.id)}<section class="block"><div class="section-cap"><h2>交寄明细</h2><b class="tag-state">${R.state(r)}</b></div>${data(mailFacts(d,p).filter(a=>a&&['交寄方式','内件','留言','预约时间','预计封发','预计可取','预计投递','预估邮资'].includes(a[0])&&!(a[0]==='留言'&&d.kind==='card')))}</section></div>
       ${d.kind==='card'?`<div class="actions save-card">
         <button class="act" id="postcard">${Postcard.find(d.design)?'保存双面明信片':'保存明信片图片'} ${icon('down')}</button>
         ${Postcard.find(d.design)?'<button class="inline" data-side="front">仅存正面</button><button class="inline" data-side="back">仅存留言面</button>':''}
         <small>图片不含街道、门牌及邮单号</small></div>`:''}
       ${C.files(id,'复制邮单号')}
       <div class="minor-actions">${canCancel?'<button class="inline" id="cancel">撤销预约</button>':''}${canReceive?'<button class="act" id="receive">确认签收</button>':''}
       <button class="inline" id="repeat">再寄一件</button>
       ${link('../services/#request/mail/'+esc(r.id),'邮件求助','go')}
       <button class="inline" id="delete">删除本机记录</button></div></div>
       <aside class="stationery"><div class="section-cap"><h2>邮件行程</h2><small>统一授时</small></div>${C.timeline(R.events(r))}
       <p class="muted">${r.cancelled?'原预约已撤销。':'行程按封发时刻与铁路运行图推演，签收须手动确认。'}</p></aside>
     </div></div>`,init(){
       C.installSlip('伊顿邮政局 · 邮单副联',id,[['邮单状态',R.state(r)],...mailFacts(d,p)],A.stamp(stamp(d.stamp)));
       for(const btn of main.querySelectorAll('#postcard,[data-side]')){
         btn.onclick=()=>Postcard.saveWithButton(btn,r,btn.dataset.side);
       }
       if($('#cancel'))$('#cancel').onclick=()=>C.confirm('撤销交寄预约？','此单将停止流转，仍可查看存根。','撤销预约',()=>{
         if(now()>=p.at){C.toast('已到交寄时间，无法撤销');refresh();return}
         C.put('mail',{...r,cancelled:now()});refresh();
       });
       if($('#receive'))$('#receive').onclick=()=>C.confirm('确认已经收到邮件？','签收时刻将记入本机存根。','确认签收',()=>{C.put('mail',{...r,received:now()});refresh()});
       $('#repeat').onclick=()=>{
         const copy=()=>{C.save('post-draft',{...d,when:starting(d.from,d.take==='door')});location.hash='send'};
         if(getDraft())C.confirm('替换现有邮单草稿？','将复制本单收寄信息并重设交寄时间。','替换',copy);else copy();
       };
       $('#delete').onclick=()=>C.confirm('删除本机邮单？','请先保存所需副联。删除后无法再用编号查询。','删除',()=>{C.erase('mail',id);location.replace('#mail')});
       const before=R.state(r,when);
       return s=>{if(R.state(r,s)!==before)refresh()};
     }};
 }
 function offices(key){
   const id=Rail.ids.includes(key)?key:who(),info=local[id];
   const desk=(name)=>`<a href="#offices/${name}" ${name===id?'aria-current="page"':''}><small>${Rail.code(name)}</small><span>${Rail.name(name)}</span>${icon('arrow')}</a>`;
   const story=id==='plain'?'南原最早的邮政代办所设在车站旁。水站街的门牌统一后，寄往十七号水站的家信才有了固定的投递地址。':Rail.places[id][4];
   return {tab:'offices',title:'邮局网点',html:`<div class="wrap workspace">
     ${C.title('北地邮路　/　06 局　07 所','邮局网点')}
     <div class="office-grid">
      <nav class="subnav branches" aria-label="收寄地点">${Rail.ids.map(desk).join('')}</nav>
      <article>
       <div class="office-detail"><div class="office-text"><div class="serial">${Rail.code(id)}　/　${C.hub(id)?'城市邮局':'沿线代办所'}</div>
       <h2>${office(id)}</h2><p>${info[1]}。</p>
       ${data([['窗口收寄',R.hours(id)],['上门揽收',C.hub(id)?R.hours(id,true):'本站仅办理到局交寄与自取']])}
       <div class="actions">${act('#send/'+id,'从这里寄件')}${link('../transport/#stations/'+id,'换乘与到站','go')}</div></div>
       <img src="${C.photo(id)}" alt="${Rail.name(id)}周边"></div>
       <p class="local-note">${story} ${id==='plain'?link('../library/#read/tracks/5','《铁轨两端》','go'):''}</p>
       <div class="section-cap"><h2>本站近期发车</h2>${link('../transport/#map','查看运行图','go')}</div>${trainList(id)}
       <details class="rules"><summary>收寄办法和计费标准</summary>
       <p>到局交寄提前 8 分预约，上门揽收提前 32 分预约。平寄在每日 10:00、17:00 封发，至少提前 32 分送达邮局。挂号入局后 40 分封发，快邮入局后 16 分封发。上门揽收另计 32 分入局。</p>
       <p>明信片、信函和包裹基本邮资依次为 0.5、0.8、2.8。包裹每锭增收 0.4，不足一锭按一锭计。跨站按运输区段与重量计收。挂号另收 3.0，快邮另收 9.0，上门揽收 1.5，投递到址 1.0。</p>
       <p>同站邮件直接交投递班。跨站以可接续的最早到达班次为准。到址投递时段为 08:00 至 18:00。到局自取按窗口开放时间办理。</p>
       </details>
      </article>
     </div></div>`,init(){
      let minute=Math.floor(now()/60);
      return s=>{if(Math.floor(s/60)!==minute){minute=Math.floor(s/60);$('.departures').outerHTML=trainList(id)}};
     }};
 }
 function page(key,id,extra){
   switch(key){
    case 'send':return send(id,extra);
    case 'review':return review();
    case 'mail':case 'track':return list(key,id);
    case 'item':return item(id);
    case 'offices':return offices(id);
    default:return home();
   }
 }
 const refresh=C.run('post',nav,page);
})();
