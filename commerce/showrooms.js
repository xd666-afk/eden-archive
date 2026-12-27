/* 以各家的货品、柜台或工艺为主视觉。所有价签、店址都从同一册里取。 */
const Showroom=(()=>{
 'use strict';
 const {get,shop,makers,price}=Book;
 const {svg,img,sign,picAlt}=Press;
 const label=(k,text)=>`<div class="s-kicker"><i></i>${text||makers[k].spot}</div>`;
 const image=(n,alt)=>img(n,alt||picAlt[n],true);
 const purchase=(id,text)=>`<button class="s-buy" data-item="${id}"><span>${text}</span><b>${price(get(id).price)}</b>${svg('go')}</button>`;
 const link=(place,text)=>`<button class="s-link" data-place="${place}">${text} ${svg('next')}</button>`;
 const halls=[
   ['食品','豆罐、海味和麦饼','M6 17h36c-2 13-6 17-18 17S9 30 6 17Zm10 21h16M14 12q-4-3 1-8M24 12q-4-3 1-8M34 12q-4-3 1-8'],
   ['行装','绒草挎包与夜车毯','M4 15h40v25H4zM17 15V8h14v7M5 22q18 7 38 0M13 15v25m22-25v25'],
   ['日用','搪瓷杯与包饭布','M7 10h26v29H7zM33 14h6q6 0 6 9t-6 9h-6M7 16h26'],
   ['车行','试骑岭轮双速车','M18 30a8 8 0 1 0-16 0 8 8 0 1 0 16 0M46 30a8 8 0 1 0-16 0 8 8 0 1 0 16 0M10 30l7-15h16L23 30H10m13 0-8-20h-4m27 20L31 8h6']
 ];
 function store(){
   return `<section class="show s-store">
     <div class="station"><div class="station-view">${image('hall','登陆城南廊，钟楼下的站前百货正厅')}</div>
      <div class="station-title">${label('store','登陆城　/　车站南廊西首')}<h1>站前百货</h1>
       <p>赶早班，带走两张热饼。<br>搭夜车，来挑一条暖毯。</p>
       <div class="doors">${[['central','逛正厅'],['kiosk','赶早晚窗']].map(([id,text])=>`<button data-place="${id}">${text} ${svg('go')}<small>${shop(id).hours}</small></button>`).join('')}</div>
      </div>
     </div>
     <div class="s-halls">${halls.map(([title,tip,d],i)=>`<button data-hall="${i}"><svg aria-hidden="true" viewBox="0 0 48 48"><path d="${d}"/></svg><span>${title}<small>${tip}</small></span>${svg('go')}</button>`).join('')}</div>
    </section>`;
 }
 function department(id){
   if(['glass','bottle','six','meal'].includes(id)||['silo','reef','field'].includes(get(id).brand))return 0;
   if(get(id).brand==='loom')return 1;
   return get(id).brand==='ridge'?3:2;
 }
 const offers={
   gorge:[
    ['bottle','带一瓶','每瓶五杯，冰过更爽口。留好瓶子，回程到柜台退押。','挑一瓶'],
    ['glass','坐下喝','西港主街临海的小窗，每份半量，从冰陶罐里现倒。等细泡落下，再添满。','去喝一杯'],
    ['six','拎一箱','六瓶共三十杯，木格隔开瓶肩。比单买省下 <span class="s-credit">'+price(Book.crateSaving)+'</span>，喝完还能退押。','看整箱']
   ],
   silo:[
    ['beans','两人分','咸肉丁煸香，矿工豆炖透。舀两碗，分一张热饼。','浓汤罐'],
    ['small','一人带','半锭一罐，少汤多豆。赶车时，往挎包里塞一罐就够。','行装罐'],
    ['green','吃清淡','每罐六块，绿线罐里是穗城高台的当季菜，和矿工豆一起慢慢炖。','净豆蔬菜罐']
   ]
 };
 const offerContent=row=>`<p>${row[2]}</p>${purchase(row[0],row[3])}`;
 function choose(k){
    return `<div class="s-choices" role="group" aria-label="选择${k==='silo'?'口味':'包装'}">
      ${offers[k].map(([,n],i)=>`<button data-offer="${i}" aria-pressed="${!i}">${n}</button>`).join('')}
     </div><div class="s-offer" aria-live="polite">${offerContent(offers[k][0])}</div>`;
 }
 function gorge(){
   return `<section class="show s-gorge">
    <svg class="g-landscape" viewBox="0 0 1200 550" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#609870" d="M0 454 120 410 188 435 366 396 501 410 616 342 660 360 715 292 796 361 905 315 997 254 1066 294 1200 151V550H0Z"/>
      <path fill="#22573e" d="M0 439 153 471 299 448 430 474 504 424 574 418 631 376 666 399 723 370 817 427 889 406 942 388 993 346 1013 370 1066 325 1125 259 1200 322V550H0Z"/>
      <path fill="#103c2c" d="M0 492 125 514 285 489 342 497 452 466 557 501 670 432 841 474 974 446 1070 403 1166 350 1200 359V550H0Z"/>
      <path fill="#f0dfab" d="M865 425Q949 442 1043 449Q1201 462 972 491Q820 508 1136 550H940Q698 505 913 484Q1158 460 1004 450Q902 438 865 425"/>
    </svg>
    <div class="s-gorge-art"><div class="g-sun"></div>
     <div class="drops">${Array.from({length:15},(_,i)=>`<i style="--i:${i};left:${7+(i*27)%89}%;top:${8+(i*17)%63}%"></i>`).join('')}</div>
     ${image('bottle','落日与长峡纸签，峡口瓶树汁绿瓶装')}</div>
    <div class="s-pitch">${label('gorge','西港　/　长峡北岸')}<h1>峡口瓶树汁</h1><p class="s-tag">冰过一回，才尝得到那点酸。</p>
      ${choose('gorge')}</div>
    <div class="g-bottom">GORGE BOTTLING<i></i>长峡落日　·　一瓶微酸</div>
   </section>`;
 }
 function silo(){
   return `<section class="show s-silo">
    <div class="s-pitch">${label('silo','穗城九仓　/　开罐早饭')}<h1>矿工豆<span>罐头</span></h1>
      <p class="s-tag">趁饼还热，蘸一口！</p>${choose('silo')}</div>
    <div class="s-can"><div class="can-rays"></div>${image('tin','橙红铁罐装九仓矿工豆')}<button data-item="bread">再加一包<b>燕麦饼</b>${svg('go')}</button></div>
   </section>`;
 }
 function reef(){
   return `<section class="show s-reef">
    <div class="s-catch">${image('fishing','新港内堤，青鱼跃出海面的三堤招贴')}
      <div class="s-pitch">${label('reef','新港三堤　/　内堤渔行')}<h1>青鱼罐头</h1>
        <p>只挑中段，浅浅一层油。<br>往热饼上一铺，山里也能尝到海的鲜。</p>
      </div>
    </div>
    <div class="fish-bar">
     <span>${sign('reef')}每罐二十分锭，十二罐一箱，省下一罐的钱。</span>
      ${purchase('fish','尝一罐')}${purchase('pack','带一箱')}
    </div>
   </section>`;
 }
 function field(){
   return `<section class="show s-field">
     <div class="f-view">${image('field')}</div>
     <article class="farm-tag"><i class="eyelet"></i>
      ${label('field','穗河北市　/　'+shop('garden').hours)}
      <h1>新麦下来了</h1><p>喝口焙麦茶，再挑一袋带回家。</p>
      <div class="crop-list">
       ${['oat','tea','veg'].map(id=>`<button data-item="${id}"><span>${get(id).name}</span><i></i><b>${price(get(id).price)}</b>${svg('go')}</button>`).join('')}
      </div>
      ${link('garden','赶早市，找青色水纹')}
     </article>
    </section>`;
 }

 const parts={
   ridge:[
    [52,69,'双速齿组','上坡换低挡，过了坡顶再换回快挡。上工那段长坡，坐着也能骑。'],
    [84,46,'低位挂架','把常背的包挂在后轮两侧，重量往下放，腾出双手握车把。挂包另售。'],
    [38,8,'车把调校','带上平常骑车的手套来。提车调好握把，骑顺了还可以回来免费调一回。']
   ],
   loom:[
    [68,28,'双线织纹','两道靛蓝线和绒草纱一起织进布里。包扔上行李架，顺着蓝线就能找回来。'],
    [65,55,'可换皮扣','用顺手的扣子，换背带也能留下。旧包带来，照着磨损的那一处单独配。'],
    [48,74,'斜纹包角','装饭盒的包角容易先磨薄。站南门市备着同色绒草布，旧包也能补。']
   ]
 };
 const pins=k=>parts[k].map(([x,y,t],i)=>`<button class="s-pin" data-pin="${i}" style="left:${x}%;top:${y}%" aria-label="${t}" aria-pressed="${!i}">${svg('add')}</button>`).join('');
 const focus=([,,t,n])=>`<strong>${t}</strong><p>${n}</p>`;
 const partText=k=>`<div class="part-text" aria-live="polite">${focus(parts[k][0])}</div>`;
 function ridge(){
   return `<section class="show s-ridge">
    <div class="ride-type" aria-hidden="true">RIDGELINE</div>
    <div class="ride-copy">${label('ridge','铁岭自行车厂　/　双速系列')}
     <h1>岭轮<span>坡道车</span></h1><p>上坡换一挡，回家轻一点。</p>
     ${purchase('bike','选整车')}${link('cycle','去后院试车坡')}</div>
    <div class="ride-photo"><div class="ride-frame">${image('roadster','岭轮双速车，赤橙钢架与挂包') + pins('ridge')}</div></div>
    <div class="ride-foot"><div class="ride-track">RIDGELINE　/　02</div>${partText('ridge')}</div>
   </section>`;
 }
 function loom(){
   return `<section class="show s-loom">
     <div class="loom-piece"><div class="loom-photo">${image('weave')+pins('loom')}</div></div>
     <div class="fabric">
      <div class="fabric-label">${sign('loom')}<span>双线织造<small>TWIN STRIPE</small></span></div>
      <h1>绒草斜纹挎包</h1><div class="selvedge"></div>
      ${partText('loom')+purchase('bag','挑一只包')}
      ${link('cloth','去站南换带配扣')}
     </div>
   </section>`;
 }
 function qin(){
   const fields=[['wagons','过磅车次','车',1],['bays','占用仓位','位',2],['nights','寄存夜数','夜',1]];
   return `<section class="show s-qin">
     <div class="depot-scene">${image('qin')}</div>
     <div class="depot-title">${label('qin','南原　/　站南仓场街十四号')}<h1>散货过磅 <br>按位寄仓</h1>
      <p>今夜寄，明早走。先把账算明白。</p>${link('depot','带车来，找秦记秤台')}</div>
     <form class="reckon">
       <div class="receipt-title"><div>${sign('qin')}<span>秦记转运货栈<small>QIN　/　FREIGHT</small></span></div><b>估价单</b></div>
       <div class="receipt-price">每车 ${price(get('weigh').price)}　 /　 每仓位每夜 ${price(get('keep').price)}</div>
       ${fields.map(([name,text,unit,n],i)=>`<div class="receipt-row"><label for="q-${name}">0${i+1}　${text}</label><span>
        <button type="button" data-step="-1" aria-label="减少${text}">${svg('minus')}</button>
        <input id="q-${name}" name="${name}" type="number" min="0" max="999" step="1" inputmode="numeric" value="${n}" required><small>${unit}</small>
        <button type="button" data-step="1" aria-label="增加${text}">${svg('add')}</button></span></div>`).join('')}
       <div class="receipt-total"><span>预估合计</span><output aria-live="polite"></output></div>
       <div class="receipt-bottom"><button type="reset">重填</button><small>常温仓位　·　运费另计</small></div>
     </form>
    </section>`;
 }
 const machines=[
    ['tractor','港用整车','港用蒸汽牵引车','满挂起步，从容进仓。','按坡度、挂重和班次配车。带一张货线平面图来，先把最陡的那段坡标出来。','works','整车订造'],
    ['overhaul','干线轮修','干线机车轮修','一车一单，按号排台。','带轮径记录和上次检修日期来。先定进厂次序，再给跑干线的车队安排替班。','machine','安排轮修'],
    ['bush','备件','连杆衬套','把铭牌拓下来。','两只成对供应。常用一号可直接到二号窗口比对，特殊轴径请带旧件来。','','查配件价']
 ];
 const bushing=`<svg class="s-bearing" viewBox="0 0 600 368" role="img" aria-label="一号连杆衬套轴向与端面示意">
   <defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V8" stroke="#93afbc" stroke-width="1.5"/></pattern></defs>
   <g stroke="#fff4d8" fill="none" stroke-width="2">
     <circle cx="155" cy="180" r="91"/><circle cx="155" cy="180" r="82"/><circle cx="155" cy="180" r="62"/>
     <path d="M335 89H365V98H512L521 107V118H335ZM335 271H365V262H512L521 253V242H335Z" fill="url(#hatch)"/>
     <path d="M335 118V242 M521 118V242 M365 98V262" opacity=".6"/>
   </g>
   <g stroke="#ec863f" fill="none"><path d="M155 54V306M28 180H556M314 89H270M314 271H270M289 89V271M282 97 296 81M282 279 296 263M335 280V330M521 280V330M335 312H521M328 320 342 304M514 320 528 304"/>
   <path d="M246 98H327M246 262H327M217 118H323M217 242H323" stroke-dasharray="5 5"/></g></svg>`;
 function machineSlide(i){
   const [id,,title,slogan,desc,pic,button]=machines[i];
   return `<div class="steel-copy"><small>TL　/　0${i+1}</small><h1>${title}</h1><h2>${slogan}</h2><p>${desc}</p>
     <button class="s-buy" data-item="${id}">${button}${svg('next')}</button></div>
     <div class="steel-view">${pic?image(pic,pic==='works'?picAlt.works:'干线蒸汽机车与车厢'):bushing}<i></i></div>`;
 }
 function forge(){
   return `<section class="show s-forge">
    <div class="steel-cap">${label('forge','铁岭机械制造厂　/　机务产品')}<span>RIDGE ENGINE WORKS</span></div>
    <div class="steel-stage" aria-live="polite">${machineSlide(0)}</div>
    <div role="group" aria-label="选择机务产品" class="steel-list">${machines.map(([,title],i)=>`<button data-machine="${i}" aria-pressed="${!i}"><small>0${i+1}</small>${title}${svg('go')}</button>`).join('')}</div>
   </section>`;
 }

 const hulls=[
   ['coaster','沿岸客货船','沿岸两港，客货同船。','一边上客，一边吊货。把两张泊位图摊开，先定舷梯和货口。','M5 63H285L331 55L311 86H22ZM31 63V44H154V63M42 44V30H136V44M54 30V18H92V30M69 18V4M78 11H59M109 30V17H123V30M177 63V14L207 61M190 32L238 51M176 14L156 60M209 62V54H252V62M283 62V28L306 58M38 51H146M47 37H130M27 73H306'],
   ['barge','港内短驳船','让下一驳靠得更顺。','短程多趟，把宽敞的装卸面留给常靠的那一舷。交船附系泊件与装载表。','M8 58L26 62H310L328 58L308 85H24ZM40 62V41H97V62M49 41V26H89V41M59 33H82M68 26V9M58 16H77M29 72H307M108 62V51H288V62M120 51V42H275V51M151 42V51M183 42V51M215 42V51M247 42V51']
 ];
 function hull(i){
   const [id,,slogan,words,d]=hulls[i];
   return `<svg class="hull" viewBox="0 0 340 100" role="img" aria-label="${get(id).name}船形">
     <path d="${d}"/><path class="tide" d="M0 78H340M9 91H118M142 91H268M285 91H335"/></svg>
    <div class="hull-copy"><strong>${slogan}</strong><p>${words}</p></div>
    <button class="s-buy" data-item="${id}">洽订船型 ${svg('next')}</button>`;
 }
 function yard(){
   return `<section class="show s-yard">
     <div class="s-launch">${image('yard')}<div class="draught"></div>
      <div class="s-pitch">${label('yard','新港造船厂　/　东侧船台')}<h1>下一条船，<br>从哪座港启航？</h1>
       <p>沿岸客货船　 /　 港内短驳船</p></div>
     </div>
     <div class="yard-cab">
      <div class="hull-tabs" role="group" aria-label="船型">${hulls.map(([,title],i)=>`<button data-hull="${i}" aria-pressed="${!i}">0${i+1}　${title}</button>`).join('')}</div>
      <div class="s-vessel" aria-live="polite">${hull(0)}</div>
     </div>
   </section>`;
 }
 const designs={store,gorge,silo,reef,field,ridge,loom,qin,forge,yard};
 function mount(k){
   const hero=document.querySelector('.show'),$=s=>hero.querySelector(s);
   function change(data,target,fn){
     const dest=$(target),buttons=hero.querySelectorAll('[data-'+data+']');
     for(const b of buttons)b.addEventListener('click',()=>{
        if(b.getAttribute('aria-pressed')==='true')return;
        buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
        dest.innerHTML=fn(Number(b.dataset[data]));
        if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
          dest.animate([{opacity:.5,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'ease-out'});
     });
   }
   if(offers[k])change('offer','.s-offer',i=>offerContent(offers[k][i]));
   if(parts[k])change('pin','.part-text',i=>focus(parts[k][i]));
   if(k==='forge')change('machine','.steel-stage',machineSlide);
   if(k==='yard')change('hull','.s-vessel',hull);
   if(k==='store'){
     const range=document.querySelector('#goods');
     const note=range.querySelector('.lead>span');
     const all=document.createElement('button');
     all.className='s-all';all.hidden=true;all.textContent='全部柜台';
     note.after(all);
     const show=n=>{
       note.hidden=n!==-1;
       all.hidden=n===-1;
       range.querySelector('h2').lastChild.textContent=n===-1?'柜台价目':halls[n][0]+'柜台';
       for(const b of range.querySelectorAll('.product'))b.hidden=n>=0&&department(b.dataset.item)!==n;
     };
     all.addEventListener('click',()=>show(-1));
     const select=n=>{
       show(n);range.tabIndex=-1;
       range.focus({preventScroll:true});range.scrollIntoView({block:'start'});
     };
     for(const b of hero.querySelectorAll('[data-hall]'))b.addEventListener('click',()=>select(+b.dataset.hall));
     document.querySelector('header a[href="#goods"]').addEventListener('click',()=>show(-1));
   }
   if(k==='gorge'){
     const qty=document.querySelector('#return-qty'),total=document.querySelector('.bottle-return output');
     const refresh=()=>{
       const n=qty.valueAsNumber;
       total.innerHTML=qty.validity.valid?'可退 '+price(n*Book.deposit):'请填 1 至 99 的整数';
       for(const b of document.querySelectorAll('[data-bottles]'))b.setAttribute('aria-pressed',String(+b.dataset.bottles===n));
     };
     qty.addEventListener('input',refresh);
     for(const b of document.querySelectorAll('[data-bottles]'))b.onclick=()=>{qty.value=b.dataset.bottles;refresh()};
     refresh();
   }
   if(k==='qin'){
     const form=$('form'),fields=[...form.querySelectorAll('input')],sum=$('output');
     function update(){
       const [cars,bays,nights]=fields.map(el=>el.valueAsNumber);
       if(fields.some(el=>!el.validity.valid)){sum.textContent='请填 0 至 999 的整数';return}
       sum.innerHTML=price(cars*get('weigh').price+bays*nights*get('keep').price);
       for(const b of form.querySelectorAll('[data-step]')){
         const n=b.parentNode.querySelector('input').valueAsNumber;
         b.disabled=b.dataset.step==='1'?n>=999:n<=0;
       }
     }
     form.oninput=update;
     form.onsubmit=e=>{e.preventDefault();update()};
     form.onreset=()=>requestAnimationFrame(update);
     form.onclick=e=>{
       const btn=e.target.closest('[data-step]');if(!btn)return;
       const input=btn.parentNode.querySelector('input');
       input.value=Math.min(999,Math.max(0,Math.floor(input.valueAsNumber||0)+Number(btn.dataset.step)));
       update();
     };
     update();
   }
 }
 return {render:k=>designs[k](),mount};
})();
