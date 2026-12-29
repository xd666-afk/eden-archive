/* 离线绘制明信片。分享图只写寄收地和称呼，不带街道、门牌及本机邮单号。 */
window.Postcard=(()=>{
  async function plate(xml,w,h){
    const src=xml.replace('<svg ',`<svg width="${w}" height="${h}" color="#1b302f" `);
    const img=new Image();
    const url=URL.createObjectURL(new Blob([src],{type:'image/svg+xml;charset=utf-8'}));
    try{img.src=url;await img.decode();return img}finally{URL.revokeObjectURL(url)}
  }
  const all=Eden.postcards,find=key=>all.find(c=>c.key===key);
  const number=c=>Eden.pad(all.indexOf(c)+1);
  const source=(c,small=false)=>'cards/'+c.key+(small?'-s':'')+'.webp';
  const picture=(c,small=false,attrs='')=>`<img src="${source(c,small)}" width="${small?480:2160}" height="${small?320:1440}" alt="${c.title} · ${c.style}" ${attrs}>`;
  const preview=()=>`<section class="card-shelf">
    <div class="section-cap"><h2>风物明信片</h2>${Life.link('#send/card','全部 '+all.length+' 款')}</div>
    <div class="shelf-row">${['radio','meadow','supper','ice'].map(key=>{
      const c=find(key);
      return `<a href="#send/card/${key}">${picture(c,true,'loading="lazy"')}<span><small>${number(c)}</small>${c.title}${Eden.icon('arrow')}</span></a>`;
    }).join('')}</div></section>`;
  function chooser(d){
    const active=find(d.design)||all[0];
    return `<section id="card-chooser" aria-label="风物明信片" ${d.kind==='card'?'':'hidden'}>
      <div class="card-show">
        <button type="button" id="card-stage" title="翻转明信片" aria-label="翻看留言面" aria-pressed="false">
          <span class="card-turn"><span id="card-front"></span><span id="card-back"></span></span>
        </button>
        <div class="proof-tools">
          <button class="inline" type="button" id="turn-card"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 10a10 10 0 0 1 18-4l2 3m0-6v6h-6M22 14a10 10 0 0 1-18 4l-2-3m0 6v-6h6"/></svg><span>翻到背面</span></button>
          <button class="inline" type="button" id="write-card">写留言${Eden.icon('arrow')}</button>
          <button class="inline" type="button" id="save-face"><span>保存正面</span>${Eden.icon('down')}</button>
        </div>
      </div>
      <div class="card-set">
        <div class="card-meta"><h2 aria-live="polite"></h2><small></small></div>
        <fieldset id="card-designs" ${d.kind==='card'?'':'disabled'}><legend>选择明信片图案</legend>
          ${all.map(c=>`<label title="${c.title} · ${c.style}">
            <input type="radio" name="design" value="${c.key}" aria-label="${c.title} · ${c.style}" ${c===active?'checked':''}>
            <span>${picture(c,true,'loading="lazy"')}<i>${number(c)}</i></span>
          </label>`).join('')}
        </fieldset>
        <div id="card-story"></div>
      </div>
    </section>`;
  }
  function front(d){
    const c=d.kind==='card'&&find(d.design);
    return c?`<figure class="mailed-art">${picture(c)}<figcaption><small>${number(c)}</small>${c.title}<span>${c.style}</span></figcaption></figure>`:'';
  }
  async function download(canvas,name){
    const file=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!file)throw Error('No canvas data');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(file);a.download=name+'.png';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
  async function face(c){
    const img=new Image();img.src=source(c);await img.decode();
    const canvas=document.createElement('canvas');
    canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
    canvas.getContext('2d').drawImage(img,0,0);
    return canvas;
  }
  async function save(record,mode='both'){
    const {d,plan}=record,c=find(d.design);
    if(c&&mode==='front')return download(await face(c),'伊顿明信片-'+number(c)+'-'+c.title);
    const rear=await back(record);
    const day=EUT.date(plan.at);
    const name='伊顿明信片-'+(c?c.title+'-':'')+Rail.code(d.from)+'-'+Rail.code(d.to)+'-'+day.y+'-'+(day.n+1);
    if(!c||mode==='back')return download(rear,name+(c?'-留言面':''));
    const canvas=document.createElement('canvas'),front=await face(c);
    canvas.width=rear.width;const h=canvas.width*2/3;
    canvas.height=h+24+rear.height;
    const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';
    ctx.fillStyle=c.ink;ctx.fillRect(0,h,canvas.width,24);
    ctx.drawImage(front,0,0,canvas.width,h);ctx.drawImage(rear,0,h+24);
    return download(canvas,name);
  }
  async function saveWithButton(btn,r,mode){
    btn.disabled=true;
    try{await save(r,mode);Life.toast('已生成明信片图片')}
    catch{Life.toast('图片生成失败，请重新载入图版后再试。')}
    finally{btn.disabled=false}
  }
  function bind(form){
    const {$}=Life,stage=$('#card-stage'),turn=$('#turn-card'),exportBtn=$('#save-face');
    const deck=$('#card-chooser'),rear=$('#card-back');
    let item,active,flipped=false,revision=0,timer;
    async function showBack(){
      const seq=++revision;
      try{
        const canvas=await back(item);
        if(seq!==revision||!stage.isConnected)return;
        canvas.setAttribute('aria-label','留言面与纪念邮票');
        rear.replaceChildren(canvas);
      }catch{if(seq===revision){flip(false);Life.toast('留言面暂时无法载入。')}}
    }
    function flip(value){
      flipped=value;
      clearTimeout(timer);
      stage.setAttribute('aria-pressed',String(value));
      const label=value?'翻回正面':'翻到背面';
      stage.setAttribute('aria-label',label);
      $('span',turn).textContent=label;
      $('span',exportBtn).textContent=value?'保存双面':'保存正面';
      if(value)showBack();
    }
    stage.onclick=turn.onclick=()=>flip(!flipped);
    exportBtn.onclick=()=>saveWithButton(exportBtn,item,flipped?'both':'front');
    $('#write-card').onclick=()=>{form.elements.letter.focus({preventScroll:true});form.elements.letter.scrollIntoView({block:'center'})};
    $('#check-back').onclick=()=>{
      flip(true);turn.focus({preventScroll:true});
      stage.scrollIntoView({block:'center'});
    };
    return (d,origin)=>{
      const card=d.kind==='card';
      deck.hidden=$('#check-back').hidden=!card;
      const c=find(d.design)||all[0];
      if(origin?.name==='kind'||origin?.name==='design'){
        const hash=card?'#send/card/'+c.key:'#send';
        if(location.hash!==hash)history.replaceState(history.state,'',hash);
      }
      if(!card){flip(false);return}
      item={d,plan:{at:d.when}};
      if(active!==c){
        active=c;
        $('#card-front').innerHTML=picture(c,false,'decoding="async"');
        $('.card-meta h2').textContent=c.title;
        $('.card-meta small').textContent=c.style+'　'+number(c)+' / '+Eden.pad(all.length);
        $('#card-story').innerHTML=`<p>${c.story}</p>${c.broadcast?`<a href="../radio/#listen/${c.broadcast}">${Eden.symbol('radio')}听这条短讯${Eden.icon('go')}</a>`:''}`;
        flip(false);
      }else if(flipped){
        clearTimeout(timer);
        timer=setTimeout(()=>{if(stage.isConnected)showBack()},125);
      }
    };
  }
  async function back({d,plan}){
    const canvas=document.createElement('canvas'),A=Printwork;
    const stamp=Object.hasOwn(A.editions,d.stamp)?d.stamp:'rail';
    const [picture,ticket,seal]=await Promise.all([
      plate(A.panorama(stamp),1920,1024),plate(A.stamp(stamp),1040,676),plate(A.postmark(d.from,plan.at),708,450)
    ]);
    const c=find(d.design);
    const ctx=canvas.getContext('2d'),ink=c?.ink||'#182b31',orange=c?.accent||'#b2421c',line='#80918b',paper=c?.paper||'#f2efdf';
    const font=(size,bold=false,mono=false)=>{ctx.font=(bold?'700 ':'')+size+'px '+(mono?'Consolas,monospace':'"Microsoft YaHei",sans-serif')};
    function lines(text,width){
      const list=[];
      for(const passage of text.split(/\r?\n/)){
        let buffer='';
        for(const ch of passage){
          if(buffer&&ctx.measureText(buffer+ch).width>width){list.push(buffer);buffer=''}
          buffer+=ch;
        }
        if(buffer||list.at(-1)!=='')list.push(buffer);
      }
      return list;
    }
    const content=d.letter||'';
    font(33);
    const rows=lines(content,965);
    const h=Math.max(c?1200:1180,630+rows.length*56);
    canvas.width=1800;canvas.height=h;
    const rect=(x,y,w,t,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,t)};
    const write=(text,x,y,color=ink,width=1430)=>{ctx.fillStyle=color;ctx.fillText(text,x,y,width)};
    rect(0,0,1800,h,paper);
    ctx.save();ctx.globalAlpha=.085;ctx.drawImage(picture,840,h-560,1050,560);ctx.restore();
    for(let i=-1;i<25;i++){
      ctx.save();ctx.translate(80*i,0);ctx.transform(1,0,-.52,1,0,0);rect(0,0,48,22,i%2?ink:c?.accent||'#fa733b');ctx.restore();
    }
    font(52,true);write('伊顿邮政',88,120);
    font(26,true,true);write('EDEN POST   /   '+Rail.code(d.from)+'  —  '+Rail.code(d.to),340,116);
    if(c){
      ctx.textAlign='right';font(31,true);write(number(c)+'　/　'+c.title,1708,119,orange,615);ctx.textAlign='left';
    }
    rect(90,167,1620,2,ink);rect(1125,225,2,h-380,line);
    ctx.drawImage(ticket,1320,228,390,254);
    ctx.save();ctx.translate(1390,535);ctx.rotate(-.2);ctx.globalAlpha=.9;ctx.drawImage(seal,-208,-116,368,234);ctx.restore();
    font(27,true);write('寄往　'+Rail.name(d.to),1196,681,orange,498);
    font(38,true);write(d.receiver,1196,748,ink,500);
    font(25,true,true);write(Life.time(plan.at)+'  EUT',1196,820,ink,480);
    font(29);write('北地纪念邮票　/　'+A.editions[stamp][0],1196,h-207,ink,496);
    font(46,true);write(d.receiver,91,287,ink,924);
    for(let i=0;i<Math.max(7,rows.length);i++)rect(90,394+i*56,966,1,'#b7beb1');
    font(33);rows.forEach((str,i)=>write(str,91,381+i*56,ink,966));
    ctx.textAlign='right';font(34,true);write(d.sender,1050,h-221,ink,900);
    font(24);write('寄自　'+Rail.name(d.from),1050,h-165,ink,900);ctx.textAlign='left';
    rect(90,h-111,1620,2,ink);
    font(22,true,true);write('EDEN     /     '+Rail.code(d.from)+'    +    '+Rail.code(d.to),90,h-54);
    font(24,true);write('北地邮路　　'+Rail.name(d.from)+'　→　'+Rail.name(d.to),1196,h-54,ink,510);
    return canvas;
  }
  return {find,preview,chooser,bind,front,save,saveWithButton};
})();
