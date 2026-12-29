/* 伊顿居民服务网。属地服务沿用公共交通网的聚落标识。 */
(()=>{
 'use strict';
 const C=Life,A=Printwork,{main,$,now,DAY,HOUR,midnight,clock,date,short,time,act,link,back,field,choices,options,data,steps}=C;
 const {icon,esc,pad}=Eden;
 const nav=[['hall','服务大厅'],['permits','票证申领'],['help','求助与报修'],['cases','我的办件']];
 const offices={
   residence:['居住凭证','内务席 · 属地登记处','凭据','登记常住地点，供迁居交接、入学或公共服务登记时查验。','用途',['常住证明','迁居交接','入学登记'],null,40,'city','interior'],
   reader:['公共图书馆借阅证','登陆城公共图书馆','阅览','用于联合编目馆的阅览与外借登记。到馆出示副联，归还时请带齐分册。','领证馆',['登陆城公共图书馆','南原站北阅览室','铁岭工人文化宫阅览室'],null,480,'library','library'],
   seat:['街角议事旁听票','街角议事 · 地方召集人','议事','在居住地参加公开会商。旁听席按场次登记，当日凭票入场。','议题',['公共水台与通道','站前集市的开闭时间','邻里照料与代办'],null,1,'council','corner'],
   harbor:['新港访客通行证','新港港务局','通行','供预约到访港务机构的访客使用。限所选时段及区域，作业栈桥不对访客开放。','访问区域',['客运东廊','港务接待厅','海事学院观测廊'],'harbor',1,'map','port'],
   class:['铁岭夜校听课票','铁岭工人文化宫','夜校','夜校向各城居民开放单次旁听。开课前请在文化宫北廊凭副联领取课页。','课程',['机车装配识图','公制量具入门','电报抄收练习'],'ridge',1,'file','education'],
   field:['试验站参观票','穗城农业试验站','参观','在西郊试验站门廊集合，随讲解员参观田间试验区。请在场次开始前到达。','参观项目',['紫梗菜育苗床','穗河麦种圃','高台灌溉渠'],'grain',1,'nature','station']
 };
 const help={
   repair:['公共设施报修','属地工务值班室','市政','水台、路灯、坡道或站廊损坏时，请注明最近门牌及损坏位置。','设施',['照明','坡道与扶栏','公共饮水台','站廊与路面'],'请保留附近门牌。工务值班室按街区归并同一处设施的报修记录。','city'],
   water:['临时用水申请','供水值班室','用水','住处停水或供水不便，可登记取水人数和能到达的公共水台。','人数',['1 人','2 至 4 人','5 至 8 人','8 人以上'],'请按登记人数核对领水容器。供水安排以公共水台当天揭示为准。','measure'],
   neighbor:['邻里协助','街角议事召集人','邻里','需要代领邮件、搬送日用品或阅读公函时，可留下会面地点和合适的时段。','协助事项',['代领邮件','搬送日用品','代读与代写','其他日常协助'],'请在约定地点核对事项。若已自行办妥，可随时在此结束登记。','services'],
   lost:['失物招领','属地失物登记处','失物','登记遗失或拾获的物品、时间与地点。请保留一项细节供当面核认。','登记性质',['寻找失物','登记拾得物'],'认领时请向登记处说明未在登记单中列出的细节。车内物品还需说明班次。','shelf'],
   mail:['邮件查找','邮政局 · 查件席','邮政','填写本机邮单号，说明寄件地点和需要查找的环节。','查询事项',['未收到取件通知','投递地址有误','内件或封套受损'],'请保留交寄副联及原封套。可在邮政局查看该邮单的预计交接地点。','post']
 };
 const destinations=['landing','plain','ridge'];
 const windows={seat:[[10,0,12,0],[16,0,18,0]],harbor:[[8,0,12,0],[14,0,18,0]],class:[[18,32,20,32],[20,40,22,40]],field:[[8,30,10,30],[14,30,16,30]]};
 const displaySlot=s=>pad(s[0])+':'+pad(s[1])+' — '+pad(s[2])+':'+pad(s[3]);
 const kind=(k,assist)=>Object.hasOwn(assist?help:offices,k)?(assist?help:offices)[k]:null;
 const here=()=>C.town(C.profile().town||C.read('place'));
 const badge=(text)=>`<span class="tag-state">${esc(text)}</span>`;
 const current=()=>C.list('cases');
 const slots=(key,data)=>{
   const start=Number(data.day),w=windows[key]?.[Number(data.slot)];
   return w?[start+w[0]*HOUR+w[1]*60,start+w[2]*HOUR+w[3]*60]:[start,start+offices[key][7]*DAY];
 };
 function status(r,s=now()){
   if(r.cancelled)return '已撤回';
   if(r.closed)return '已办结';
   if(r.assist)return s<r.next?'已登记':r.updates?.length?'已补充':'待确认';
   if(s>=r.until)return '已到期';
   if(s<r.start)return '待生效';
   return '有效';
 }
 function cityKey(key,d){
    if(key==='reader')return destinations[Number(d.choice)];
    return offices[key]?.[6]||d.town;
 }
 function address(key,d){
   const id=cityKey(key,d);
   return ({residence:d.address,reader:offices.reader[5][d.choice],seat:C.local[id][2]+'议事室',harbor:offices.harbor[5][d.choice],class:'工人文化宫北廊',field:'西郊试验站门廊'})[key];
 }
 function venue(key,d,receipt=false){
   const place=Rail.name(cityKey(key,d));
   if(key==='residence'&&!receipt)return place+'属地登记处';
   const line=address(key,d);
   return line.startsWith(place)?line:place+'　'+line;
 }
 function tile(key,assist=false){
   const a=kind(key,assist),href=(assist?'#request/':'#apply/')+key;
   return `<a class="procedure" href="${href}"><div>${Eden.symbol(assist?a[7]:a[8])}<small>${a[2]}</small>${icon('go')}</div>
    <h2>${a[0]}</h2><p>${a[3]}</p><div class="owner">${a[1]}</div></a>`;
 }
 function areaName(id){return Rail.name(id)+' · '+C.local[id][2]}
 function card(me){
   const id=C.town(me.town);
   return `<div class="resident-card paper"><div class="card-head"><img src="../archive/services/mark.svg" alt=""><span>伊顿居民卡<small>EDEN　/　RESIDENT</small></span><b>${Rail.code(id)}</b></div>
    <div class="personal"><h2>${esc(me.alias)}</h2><p>${Rail.name(id)}　${esc(me.address)}</p></div>
    ${A.panorama(['harbor','west'].includes(id)?'port':id==='landing'?'city':'rail',true)}
    <div class="card-no">${esc(me.id)}<small>${short(me.created)} 领用</small></div></div>`;
 }
 function hall(){
   const me=C.profile(),id=C.town(C.read('place')||here()),items=current(),count=items.filter(r=>!r.cancelled&&!r.closed&&(r.assist||r.until>now())).length;
   const action=(href,name,txt,ic)=>`<a href="${href}">${Eden.symbol(ic)}<div><strong>${name}</strong><small>${txt}</small></div>${icon('go')}</a>`;
   const picks=['residence','reader','seat','harbor','class','field'];
   return {tab:'hall',title:'服务大厅',html:`
   <div class="masthead civic">
    <div class="city-window"><img src="${id==='landing'?Eden.image(75):C.photo(id)}" alt="${Rail.name(id)}街区"></div>
    <div class="wrap wide-hero">
     <div class="opening"><div class="serial">伊顿纪元　<span data-date></span>　 /　 <time data-clock></time></div>
      <h1>居民服务大厅</h1>
      <p class="local-person">${me.alias?'<b>'+esc(me.alias)+'</b>　/　':''}${icon('locate')}${areaName(id)}</p>
      <div class="actions">${act('#profile',me.id?'查看居民卡':'登记居民卡')}${link('#cases','我的办件'+(count?'　'+pad(count):''))}</div>
     </div>
     <div class="city-index"><span>${Rail.code(id)}</span><div><small>当 地 服 务</small><strong>${Rail.name(id)}</strong></div></div>
    </div>
   </div>
   <div class="wrap counter-home">
    <div class="quick-lanes">
     ${action('#permits','票证申领','居住、借阅与参访','file')}${action('#help','求助与报修','邻里协助与设施维护','services')}${action('../post/','邮政寄递','寄信、包裹与查件','post')}${action('../transport/','公共交通','出行查询与车票','transport')}
    </div>
    <div class="civic-columns">
     <section><div class="section-cap"><h2>常用票证</h2>${link('#permits','全部票证')}</div>
      <div class="pick-list">${picks.map(key=>`<a href="#apply/${key}">${Eden.symbol(offices[key][8])}<span>${offices[key][0]}</span>${icon('arrow')}</a>`).join('')}</div></section>
     <section class="neighbour"><div class="section-cap"><h2>就近办事</h2><label class="place-picker"><span>${Rail.name(id)}</span>${icon('down')}<select id="place" aria-label="切换服务地">${C.towns(id)}</select></label></div>
     <h3>${C.office(id)}</h3><p>${C.local[id][1]}。</p>
     <div class="actions">${link('../post/#offices/'+id,'收寄时间','go')}${link('../transport/#stations/'+id,'车站换乘','go')}</div></section>
    </div>
   </div>`,init(){
      $('#place').onchange=()=>{
        const place=$('#place').value;
        C.save('place',place);
        refresh({keepPosition:true,focusTarget:'#place'});
      };
    }};
 }
 function profile(mode){
   const me=C.profile(),id=here(),edit=!me.id||mode==='edit';
   const rows=[['持卡人',me.alias],['常住地',Rail.name(id)],['登记地址',me.address],['领用时间',me.id?time(me.created):'']];
   const title=me.id?(edit?'变更居住资料':'我的居民卡'):'登记居民卡';
   return {tab:'hall',title,html:`<div class="wrap workspace">
    ${back('#hall','服务大厅')}${C.title('内务席　 /　 属地登记',title)}
    <div class="split identity-pair">
     ${edit?`<form class="block segments" id="register" data-editor autocomplete="off" novalidate>
       <h2>常住资料</h2><p class="muted">${C.note}</p>
       ${field('alias','居民称呼',me.alias||'','填写伊顿化名',24)}
       ${choices('town','常住地',C.towns(id))}
       ${field('address','街区与门牌',me.address||'',C.local[id][3],60)}
       <button type="button" class="inline" id="fill-profile">使用示例门牌</button>
       <div class="actions"><button type="submit" class="act">${me.id?'保存变更':'领取居民卡'} ${icon('arrow')}</button>${link(me.id?'#profile':'#permits',me.id?'取消':'跳过登记，直接办事')}</div>
      </form>`:`<section class="segments"><div class="specimen">${card(me)}</div>${C.files(me.id,'复制卡号')}</section>`}
     ${edit?`<aside><div id="preview-card">${card({alias:me.alias||'居民称呼',address:me.address||'街区与门牌',id:me.id||'RC　/　待登记',town:id,created:me.created||now()})}</div>
        <p class="muted">办证、求助和填写新邮单时，将自动带入以上资料。变更不影响原有副联。</p></aside>`:
        `<section class="stationery"><div class="section-cap"><h2>登记资料</h2>${link('#profile/edit','变更')}</div>${data(rows)}
         <div class="actions">${act('#permits','申领票证')}${link('../post/#send','填写邮单','go')}${link('../bank/#online','个人网银','go')}</div>
         <p class="muted">居民卡仅在本机使用。已签发票证保留申请时的资料。</p><button id="remove-card" class="inline">移除本机居民卡</button></section>`}
    </div></div>`,init(){
      if(edit){
        const f=$('#register'),e=f.elements;
        f.oninput=()=>{
          e.address.placeholder=C.local[e.town.value][3];
          $('#preview-card').innerHTML=card({alias:e.alias.value||'居民称呼',town:e.town.value,address:e.address.value||'街区与门牌',id:me.id||'RC　/　待登记',created:me.created||now()});
        };
        $('#fill-profile').onclick=()=>{e.address.value=C.local[e.town.value][3];if(!e.alias.value.trim())e.alias.value='林澄';e.alias.setCustomValidity('');e.address.setCustomValidity('');f.oninput()};
        f.onsubmit=ev=>{
          ev.preventDefault();if(!C.valid(f))return;
          const d=C.formData(f);
          C.save('profile',{...d,id:me.id||C.number('RC',d.town),created:me.created||now()});
          C.save('place',d.town);
          if(location.hash==='#profile')refresh();else location.replace('#profile');
        };
      }else{
        C.installSlip('伊顿居民卡',me.id,rows,A.panorama(['harbor','west'].includes(id)?'port':id==='landing'?'city':'rail',true));
        $('#remove-card').onclick=()=>C.confirm('移除居民卡？','自动填入的资料会清除。已保存的草稿、票证和邮单仍可在各自栏目删除。','移除',()=>{C.save('profile',null);location.replace('#hall')});
      }
    }};
 }
 function directory(assist){
   const list=assist?help:offices,tab=assist?'help':'permits',title=assist?'求助与报修':'票证申领';
   return {tab,title,html:`<div class="wrap workspace">
     ${C.title(assist?'属地受理　 /　 日常事务':'居民事务　 /　 电子副联',title)}
     <div class="dir-row"><p>${assist?'日常事项可补充说明、查看受理处与回告。登记仅保存在本机，无法呼叫现实救援。':'选择事项，核对申请资料后领取电子副联。无需预先登记居民卡。'}</p>${link('#cases','我的办件')}</div>
     <div class="procedure-grid">${Object.keys(list).map(k=>tile(k,assist)).join('')}
     ${assist?`<a class="procedure offsite" href="../post/#track"><div>${Eden.symbol('post')}<small>自助查询</small>${icon('go')}</div><h2>查询邮件行程</h2><p>凭交寄副联查找封发、列车接续与到局时间。</p><div class="owner">伊顿邮政局</div></a>`:''}
     </div>
    </div>`};
 }
 const mailNumber=/^EP-[A-Z]{2}-\d{6,}-[A-Z0-9]{6}$/i;
 const draftKey=(key,assist)=>'draft.'+(assist?'help.':'apply.')+key;
 const drafts=()=>[...Object.keys(offices).map(k=>[k,false]),...Object.keys(help).map(k=>[k,true])].filter(([k,h])=>C.read(draftKey(k,h)));
 function details(key,d,assist){
   const a=kind(key,assist);
   return [['申请人',d.alias],['所在地',Rail.name(d.town)],...[assist?['事发地点',d.address]:['常住地址',d.address]],[a[4],a[5][d.choice]],
     ...(assist?[key==='mail'?['邮单号',d.mail]:null,['情况说明',d.description]]:[
       [key==='residence'?'受理处':'办理地点',venue(key,d)],
       ['生效日期',date(Number(d.day))],
       [windows[key]?'入场时段':'有效期',windows[key]?displaySlot(windows[key][d.slot]):a[7]+' 日']
     ])];
 }
 function intro(key,assist){
   const a=kind(key,assist);
   const hint=assist?'登记后立即生成回执。受理进度按统一授时推演，可补充情况、撤回或确认办结。':
   ({residence:'凭证仅对应本次填报的常住地址。迁居后请按新地址申领。',reader:'借阅证有效期为 480 日。馆藏小说与地方文献可在线查阅。',seat:'场次以所选所在地的街角议事室为准。每票限一人。',harbor:'通行范围限已登记的访问区域，离开时请从原入口交回访客牌。',class:'凭票进入铁岭工人文化宫。首场 18:32 开始，第二场 20:40 开始。',field:'从穗城站西口乘农社马车，在西郊试验站下车。'})[key];
   const path=assist?(key==='mail'?'../post/#mail':'../council/#office/interior'):key==='reader'?'../library/':'../council/#office/'+a[9];
   return `<aside class="stationery info-block"><div class="org-sign">${Eden.symbol(assist?a[7]:a[8])}<span>${a[1]}</span></div>
    <h2>${assist?'登记须知':'办理须知'}</h2><p>${a[3]}</p><p>${hint}</p>${link(path,assist&&key==='mail'?'查看邮单':key==='reader'?'前往图书馆':'查阅机构','go')}</aside>`;
 }
 function apply(key,assist,mailId){
   const a=kind(key,assist);
   if(!a)return directory(assist);
   const k=draftKey(key,assist),draft=C.read(k),me=C.profile(),tab=assist?'help':'permits',title=a[0];
   const t=now(),start=midnight(t)+(windows[key]?DAY:0);
   const d={alias:me.alias||'',town:here(),address:assist?'':me.address||'',choice:0,day:start,slot:0,description:'',mail:'',...draft};
   const mail=assist&&key==='mail'&&C.find('mail',mailId);
   if(mail){d.mail=mail.id;d.town=mail.d.to;d.address=C.office(d.town);if(!d.alias)d.alias=mail.d.receiver}
   const dates=Array.from({length:16},(_,i)=>[start+i*DAY,date(start+i*DAY)]);
   const first=assist?'填写情况':'填写申请';
   return {tab,title,html:`<div class="wrap workspace">
     ${back('#'+tab,assist?'求助与报修':'票证申领')}${C.title('居民服务　 /　 '+a[2],title)}
     ${steps([first,'核对资料',assist?'受理回执':'领取副联'],0)}
     <div class="split">
      <form id="service-form" class="block segments" data-editor autocomplete="off" novalidate>
       <div class="helper"><p>${C.note}</p><button type="button" class="inline" id="demo">填入示例</button></div>
       <div class="fields">
        ${field('alias','申请人称呼',d.alias,'伊顿化名',24)}
        ${choices('town',assist?'事发地':'常住地',C.towns(d.town))}
        ${field('address',assist?'具体地点':'街区与门牌',d.address,assist?C.local[d.town][2]:C.local[d.town][3],60)}
        ${choices('choice',a[4],options(a[5].map((c,i)=>[i,c]),d.choice))}
        ${assist?(key==='mail'?field('mail','邮单号',d.mail,'交寄副联上的 EP 编号',32,'required list="mail-ids"')+`<datalist id="mail-ids">${C.list('mail').map(m=>'<option value="'+esc(m.id)+'">'+esc(m.d.receiver)+'</option>').join('')}</datalist>`:'')+
          C.area('description','情况说明',d.description,'请写明发生时间、现场情况和需要的协助。'):
          choices('day',windows[key]?'到访日期':'生效日期',options(dates,d.day))+
          (windows[key]?choices('slot','入场时段',options(windows[key].map((w,i)=>[i,displaySlot(w)]),d.slot)):`<div class="field constant"><span>有效期</span><b>${a[7]} 日</b></div>`)}
       </div>
       <p class="muted" id="assigned"></p>
       ${assist?'<p class="safety-note">此处仅作本机登记，不会向外部发送求助。请勿用于现实紧急情况。</p>':''}
       ${C.actions('核对资料')}
      </form>
      ${intro(key,assist)}
     </div></div>`,init(){
       const f=$('#service-form'),e=f.elements;
       const update=(save=true)=>{
         const obj=C.formData(f);
         e.address.placeholder=assist?C.local[obj.town][2]:C.local[obj.town][3];
         $('#assigned').textContent=assist?'受理处　/　'+Rail.name(obj.town)+' · '+a[1]:(key==='residence'?'受理处':'办理地点')+'　/　'+venue(key,obj);
         if(save)C.save(k,obj);
       };
       f.oninput=()=>update();f.onchange=()=>update();update(false);
       $('#demo').onclick=()=>{
         for(const el of f.querySelectorAll('input,textarea'))el.setCustomValidity('');
         if(!e.alias.value.trim())e.alias.value='林澄';
         if(!e.address.value.trim())e.address.value=C.local[e.town.value][assist?2:3];
         if(assist&&!e.description.value)e.description.value=({repair:'今晨经过东侧坡道时发现两盏照明灯没有亮，请安排检修。',neighbor:'请帮忙从街角领取一袋日用品，下午可以在廊口交接。',lost:'今天早班车后遗失一只绒草挎包，外袋夹着一本时刻表。',water:'住处水台暂停供水，想在附近的公共水台代领今日用水。',mail:'原定到局自取，想确认邮件目前在哪一处交接。'})[key];
         if(e.mail&&!e.mail.value)e.mail.value=C.list('mail')[0]?.id||'EP-LD-105338-H6N02A';
         update();
       };
       $('[data-save]').onclick=()=>C.toast(C.save(k,C.formData(f))?'已保存到我的办件':'当前只能暂存，请勿关闭页面');
       f.onsubmit=ev=>{
         ev.preventDefault();
         if(!C.valid(f))return;
         if(e.mail&&!mailNumber.test(e.mail.value.trim())){
           e.mail.setCustomValidity('请核对副联上的完整邮单号。');e.mail.reportValidity();return;
         }
         update();location.hash=(assist?'verify/':'review/')+key;
       };
     }};
 }
 function review(key,assist){
   const a=kind(key,assist),k=draftKey(key,assist),d=C.read(k);
   if(!a)return directory(assist);
   const tab=assist?'help':'permits',returnTo='#'+(assist?'request/':'apply/')+key;
   const valid=!!d?.alias&&d.address&&Rail.ids.includes(d.town)&&a[5].at(Number(d.choice))&&
     (assist?d.description&&(key!=='mail'||mailNumber.test(d.mail)):
       Number.isFinite(Number(d.day))&&Number(d.day)%DAY===0&&(!windows[key]||windows[key][d.slot]));
   if(!valid)return {tab,title:a[0],html:`<div class="wrap workspace">${C.blank('请先填写资料',a[0]+'的资料尚未填齐，或已生成副联。',act(returnTo,'返回填写')+link('#cases','我的办件'))}</div>`};
   return {tab,title:'核对资料',html:`<div class="wrap workspace">
    ${back(returnTo,'修改资料')}${C.title('居民服务　 /　 核对资料',a[0])}
    ${steps([assist?'填写情况':'填写申请','核对资料',assist?'受理回执':'领取副联'],1)}
    <div class="split"><div class="segments">
    <div class="block">${data(details(key,d,assist))}<p class="muted">${assist?'本机登记不向外发送求助。':'提交后生成本机电子副联。'}请确认所填信息正确。</p></div>
    <p class="error-text" role="alert" hidden></p>
    <div class="actions"><button class="act" id="submit-case">${assist?'确认登记':'确认申领'} ${icon('check')}</button>${link(returnTo,'返回修改','back')}</div></div>${intro(key,assist)}
    </div></div>`,init(){
      $('#submit-case').onclick=()=>{
        const t=now(),error=$('.error-text');
        if(JSON.stringify(C.read(k))!==JSON.stringify(d)||(!assist&&(Number(d.day)<midnight(t)||slots(key,d)[1]<=t))){
          error.textContent='资料或日期有变动，请返回修改后再核对。';error.hidden=false;return;
        }
        const record={key,d,assist,created:t,id:C.number(assist?'HS':'RS',d.town)};
        if(assist)record.next=t+32*60;
        else {
          [record.start,record.until]=slots(key,d);record.start=Math.max(t,record.start);
        }
        $('#submit-case').disabled=true;C.put('cases',record);C.save(k,null);location.replace('#case/'+record.id);
      };
    }};
 }
 function ticket(r){
    const {key,d}=r,a=offices[key],id=cityKey(key,d);
    const pic=['seat','residence'].includes(key)?'city':key==='harbor'?'port':'rail';
    return `<div class="ticket paper">
     <div class="ticket-band"><b>伊顿　/　居民服务</b><span>${a[2]}　 ·　 ${Rail.code(id)}</span></div>
     <div class="ticket-body"><div><h2>${a[0]}</h2><p>${esc(d.alias)}</p><small>${esc(a[5][d.choice])}</small></div>${A.panorama(pic,true)}</div>
     <div class="ticket-stub"><div><small>${windows[key]?'入场时间':'有效期'}</small><b>${date(r.start)}　${windows[key]?displaySlot(windows[key][d.slot]):'至 '+date(r.until-1)}</b><p>${esc(venue(key,d,true))}</p></div><strong>${status(r)}</strong></div>
     <div class="ticket-end"><span>${a[1]}</span><b>${esc(r.id)}</b></div>
    </div>`;
 }
 function show(id){
   const r=C.find('cases',id);
   if(!r||!kind(r.key,r.assist))return {tab:'cases',title:'我的办件',html:`<div class="wrap workspace">${C.blank('本机没有这份记录','请在办理时使用的浏览器中查阅。',act('#cases','我的办件'))}</div>`};
   const {d,key,assist}=r,a=kind(key,assist),title=assist?'受理回执':'票证副联',s=status(r);
   const done=!!(r.closed||r.cancelled),open=assist&&!done;
   const events=[[r.created,'登记受理',a[1]],...(r.updates||[]).map(u=>[u.at,'补充说明',u.text])];
   if(assist&&(!done||r.next<=(r.closed||r.cancelled)))events.push([r.next,'回告核对',a[6]]);
   if(!assist&&!r.cancelled)events.push([r.start,'生效',a[0]],[r.until,'有效期结束','可重新申领']);
   if(done)events.push([r.closed||r.cancelled,s,'由申请人确认']);
   events.sort((a,b)=>a[0]-b[0]);
   const entries=details(key,d,assist);
   const pairs=[['编号',r.id],['办理状态',s],['登记时间',time(r.created)],['受理处',a[1]],...entries,...(r.updates||[]).map(u=>['补充 '+time(u.at),u.text])];
   return {tab:'cases',title,html:`<div class="wrap workspace">
    ${back('#cases','我的办件')}${C.title((assist?'求助与报修':'票证申领')+'　 /　 '+esc(id),title)}
    <div class="split"><div class="segments">
     <div class="specimen">${assist?`<section class="block"><div class="section-cap"><h2>${a[0]}</h2>${badge(s)}</div>${data(pairs)}</section>`:ticket(r)}
     </div>
     ${C.files(id)}
     ${open?`<form class="block segments" id="follow" data-editor novalidate>
       ${C.area('message','补充情况','','补充现场变化或更正原有说明。',240)}
       <div class="actions"><button class="act ghost" type="submit">提交补充</button><button class="inline" type="button" id="finish">问题已解决</button></div></form>`:''}
     <div class="minor-actions">
      ${!done&&s!=='已到期'?'<button class="inline" id="withdraw">撤回'+(assist?'登记':'票证')+'</button>':''}
      ${link('#'+(assist?'request/':'apply/')+key,assist?'再次登记':'重新申领')}
      ${key==='reader'?link('../library/','前往图书馆','go'):key==='mail'&&C.find('mail',d.mail.toUpperCase())?link('../post/#item/'+esc(d.mail.toUpperCase()),'查看邮单','go'):(!assist&&windows[key]?link('../transport/#stations/'+cityKey(key,d),'查到站时刻','go'):'')}
      <button class="inline" id="erase">删除本机记录</button>
     </div>
    </div><aside class="stationery">
      <h2>${assist?'办理进度':'领用记录'}</h2>${C.timeline(events)}
      <p class="muted">${assist?'本机按登记时间生成办理提示，未向外部机构发送任何信息。':a[3]}</p>
    </aside></div></div>`,init(){
      C.installSlip('伊顿居民服务 · '+a[0],id,pairs,assist?'':A.panorama(key==='harbor'?'port':key==='residence'?'city':'rail',true));
      const change=patch=>{C.put('cases',{...r,...patch});refresh()};
      if(open){
        $('#follow').onsubmit=e=>{
          e.preventDefault();if(!C.valid(e.target))return;
          change({updates:[...(r.updates||[]),{at:now(),text:C.formData(e.target).message}]});
          C.toast('说明已附入回执');
        };
        $('#finish').onclick=()=>C.confirm('确认问题已解决？','办结后这份回执会保留，不能再补充情况。','确认办结',()=>change({closed:now()}));
      }
      if($('#withdraw'))$('#withdraw').onclick=()=>C.confirm(assist?'撤回登记？':'撤回票证？',assist?'原回执仍可查阅，登记不再继续。':'该票证将停止使用，原副联仍可查阅。','撤回',()=>change({cancelled:now()}));
      $('#erase').onclick=()=>C.confirm('删除本机记录？','删除后无法找回这份记录。可先下载副联留存。','删除',()=>{C.erase('cases',id);location.replace('#cases')});
      return t=>{
        if(status(r,t)===s)return;
        if($('#follow textarea')?.value){
          if($('.tag-state').textContent!==status(r,t)){$('.tag-state').textContent=status(r,t);$('.timeline').outerHTML=C.timeline(events,t)}
          return
        }
        refresh();
      };
    }};
 }
 function cases(filter){
   const records=current(),pending=drafts();
   const filters={all:'全部',tickets:'票证',assistance:'求助',draft:'草稿'};
   const group=Object.hasOwn(filters,filter)?filter:'all';
   const show=records.filter(r=>group==='all'||group===(r.assist?'assistance':'tickets'));
   const unfinished=group==='all'||group==='draft'?pending:[];
   return {tab:'cases',title:'我的办件',html:`<div class="wrap workspace narrow-work">
     ${C.title('居民服务　 /　 本机存根','我的办件')}
     <div class="dir-row"><p>仅显示本机浏览器中的申请与回执，邮单请到邮政局查阅。</p>${link('../post/#mail','我的邮单','go')}</div>
     <nav class="subnav" aria-label="办件分类">${Object.entries(filters).map(([k,v])=>`<a href="#cases/${k}" ${group===k?'aria-current="true"':''}>${v}${k==='draft'?'　'+pad(pending.length):''}</a>`).join('')}</nav>
     ${unfinished.map(([key,assist])=>`<div class="draft-row"><span><small>草稿　</small><b>${kind(key,assist)[0]}</b></span>${link('#'+(assist?'request/':'apply/')+key,'继续填写')}<button class="inline" data-erase="${draftKey(key,assist)}">删除草稿</button></div>`).join('')}
     <div class="records">${show.map(r=>`<a href="#case/${esc(r.id)}"><div><small>${time(r.created)}　/　${esc(r.id)}</small><strong>${kind(r.key,r.assist)[0]}　·　${esc(r.d.alias)}</strong></div><span data-state="${esc(r.id)}">${status(r)}</span>${icon('arrow')}</a>`).join('')}</div>
     ${show.length||unfinished.length?'':C.blank('暂无'+(group==='all'?'办件':filters[group]),'申请或保存草稿后，可在这里查阅。',act(group==='assistance'?'#help':'#permits',group==='assistance'?'求助与报修':'票证申领'))}
     <div class="actions">${link('#profile',C.profile().id?'我的居民卡':'登记居民卡')}${link('../transport/#wallet','交通票夹','go')}</div>
   </div>`,init(){
     for(const el of main.querySelectorAll('[data-erase]'))el.onclick=()=>C.confirm('删除草稿？','已填写但未提交的内容将会清除。','删除',()=>{C.save(el.dataset.erase,null);refresh()});
     return s=>{for(const el of main.querySelectorAll('[data-state]'))el.textContent=status(records.find(r=>r.id===el.dataset.state),s)};
   }};
 }
 function page(key,id,extra){
   switch(key){
    case 'profile':return profile(id);
    case 'permits':case 'help':return directory(key==='help');
    case 'apply':case 'request':return apply(id,key==='request',extra);
    case 'review':case 'verify':return review(id,key==='verify');
    case 'cases':return cases(id);
    case 'case':return show(id);
    default:return hall();
   }
 }
 const refresh=C.run('services',nav,page);
})();
