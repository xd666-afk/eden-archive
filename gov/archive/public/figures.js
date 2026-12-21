/* 人文与地理图解 */
Eden.figures=(()=>{
  const labels={
    grade:['台地货运','以一箱货物从河滨送达上层台地所增加的重力势能为基准。各箱等重，不计车重和摩擦。'],
    tide:['一条水线的退程','示意滩面坡度均一，纵向放大。实际水线还会受到潮沟、风和波浪影响。'],
    basin:['盐湖岸带','剖面示意。盐壳、黑膏和泥层厚度经放大，位置随水位迁移。'],
    river:['西流干流的水源','南地西岸流域纵剖示意。由右侧西南湿丘向左侧近岸读图。'],
    cloud:['西陆火山剖面','东西向示意。近海湿润气流从东侧向火山高处抬升。'],
    lake:['灰湖沿岸的连通','北境一处林下支沟入湖的示意平面。三幅代表不同水位，未按实测岸线绘制。'],
    sill:['深水通道的门槛','两座海盆之间的纵剖示意。虚线标明门槛深度。流线表示可能的交换路径，不能据此判定实际流向。'],
    snail:['旧湾的繁殖记录','依旧湾调查记录排列。横向只表示先后，线长不代表实际年数，断点不代表个体死亡日期。'],
    ice:['圣赫尔达号航次','据海图残页及返港记录排列。各段表示航次先后，点距不代表里程。'],
    pass:['中段勘路日序','由南原至灰湖镇。日期按行记编排，地形为示意剖面。']
  };
  const books={cities:{1:'grade',2:'grade'},surface:{1:'river',2:'cloud',3:'basin',4:'tide',5:'lake',6:'sill',7:'snail'},ice:{7:'ice'},pass:{8:'pass'}};
  const modes={
    grade:['一箱','两箱','三箱'],
    tide:['缓滩 1∶200','泥滩 1∶100','陡岸 1∶20'],
    river:['丰水期','枯水期'],
    cloud:['东坡','分水岭','西坡'],
    lake:['开冻','水涨入滩','退水'],
    sill:['门槛以上','近底水层','垂向混合'],
    snail:['筑堤前','围堤以后','复查'],
    basin:['涨水','缓退','初旱','久旱'],
    ice:['新港','55° S','61° S','72° S','返航'],
    pass:['1 日','3 日','4—5 日','6—8 日','10 日','14 日']
  };
  const first={tide:1,grade:1,river:1,cloud:0,basin:2,ice:3,pass:4,lake:0,sill:0,snail:1};
  const range={tide:['潮位下降',.5,3,.5,2,' 格'],grade:['提升高度',5,100,5,50,'%']};
  const line=(d,style='fg',w=2,fill='none')=>`<path d="${d}" class="${style}" stroke-width="${w}" fill="${fill}"/>`;
  const pt=(x,y,r=5,css='loc')=>`<circle cx="${x}" cy="${y}" r="${r}" class="${css}"/>`;
  const label=(x,y,str,anchor='middle',cls='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${str}</text>`;
  const chips=(kind,i)=>modes[kind].map((l,n)=>`<button aria-pressed="${n===i}" type="button" data-state="${n}">${l}</button>`).join('');
  const wind=(d)=>line(d,'stream',2.5)+line(d,'halo',1);
  const rain=(x,y,k)=>Array.from({length:k},(_,i)=>line('M'+(x+i*13)+' '+(y+6*Math.sin(i))+'l-6 14','rain',2)).join('');
  const note=(heading,readout,details)=>`<div class="fig-value"><b>${heading}</b><span>${readout}</span></div><div class="fig-desc">${details}</div>`;
  function draw(kind,i,v){
    let svg='',summary='';
    if(kind==='tide'){
      const slope=[200,100,20][i],run=slope*v,dx=run/600*455,dy=v*36,x=104+dx,y=70+dy;
      const end=Math.min(616,104+128/36*slope/600*455);
      const endY=Math.min(198,70+(616-104)/455*600/slope*36);
      svg=line(`M16 44H60L104 70L${end} ${endY}H616V211H16Z`,'ground',2,'#394139')+
        line(`M${x} ${y}H616V${endY}H${end}Z`,'sea',1,'#1d586b')+
        line('M104 70H616','fine',1.5)+line(`M${x} ${y}H616`,'aqua',3)+
        line(`M104 62V30M${x} ${y-6}V30M104 36H${x}`,'fg',1.5)+pt(104,70)+pt(x,y,5,'blue')+
        label(104+dx/2,23,run+' 格','middle','em')+label(x>523?x-14:610,58,'原水位','end')+
        label(610,y+24,'退潮后','end')+label(30,184,'滩面','start');
      summary=note('水线水平后退',run+' 格','两把量尺的刻度相同。每向海 '+slope+' 格，滩面降低一格。潮位下降 '+v+' 格，水线向海移动约 '+run+' 格。');
    }else if(kind==='grade'){
      const crates=i+1,ratio=crates*v/100;
      const x=521-v*4,y=185-v*1.1;
      svg=line('M16 75H122L322 130L522 185H616V213H16Z','ground',2,'#434536')+
        line('M32 74V40H100V74M51 74V40M80 74V40M25 38H110M530 184V152H598V184M546 152V133H566V152','fg')+
        line('M190 95v88m55-73v73m55-58v58m55-43v43m55-28v28m55-13v13','support',1.3)+
        line('M122 75H520V185M122 185H522','fine')+
        line(`M${x} ${y}H121V185`,'fine',1.2)+
        line(`M${x} ${y}L521 185`,'aqua',4)+pt(x,y,6,'blue')+pt(521,185)+
        line(`M${x-11} ${y-13}h22v-14h-22Z`,'fg',2,'#c89e61')+
        label(69,24,'上层台地')+label(272,51,'坡地')+label(551,119,'河滨新城')+
        label(70,163,v+'%','middle','em')+label(475,32,'全程高差 100%');
      summary=note('重力势能增量',ratio.toFixed(2)+' 倍','将'+modes.grade[i]+'货物抬升至全程高差的 '+v+'%，所做的功是一箱货物升完全程的 '+ratio+' 倍。货物和高差不变时，延长坡道可以减小所需推力，克服重力所做的功不变。');
    }else if(kind==='river'){
      svg=line('M16 177H109L142 169L226 161L270 149L351 143L379 113L443 105Q478 136 524 103L550 74L585 49L616 61V212H16Z','ground',2,'#39453b')+
        line('M16 167H112L135 177H16Z','sea',1,'#1e5b6c')+
        line('M111 168L224 159L270 147L351 141L378 111L443 103H524L551 74L582 54','aqua',i?3:6)+
        line('M442 104Q478 135 524 104Z','sea',1,'#25889a')+
        line('M600 118 Q516 153 410 152T180 175','stream',3)+
        wind('M572 86Q526 117 474 109M442 102Q391 98 350 136L132 164')+
        rain(515,32,i?2:7)+label(610,24,'西南湿丘','end')+label(473,85,'淡水湖')+
        label(220,141,'干旱河段')+label(21,150,'冷流岸','start')+label(423,195,'裂隙与风化层','middle','em')+
        line('M315 75L304 145','fine')+label(314,63,'坡脚泉')+pt(304,145,4.5,'blue')+
        line('M304 145L345 160L383 154','stream',2);
      summary=i?note('枯水期','湖水与地下水','降雨间歇期，湖泊缓慢出流，裂隙水在坡脚出露。邻近的干沟没有同样的湿丘集水区。'):note('丰水期','降水与蓄水','湿丘降水补给干流。一部分水留在湖中，一部分进入风化层，为下一段少雨期提供补给。');
    }else if(kind==='cloud'){
      svg=line('M14 177H616V212H14Z','sea',1,'#214b61')+
        line('M44 180L126 157L170 136L233 110L295 69L325 71L390 112L456 148L570 180Z','ground',2,'#594936')+
        line('M323 72L390 112L456 148L570 180H354Z','forest',1,'#255448')+
        wind('M606 135Q506 132 410 74T300 43Q237 66 162 109T43 141')+
        line('M292 48L285 50L293 55M500 112L488 112L494 121M139 113L129 120L141 121','fg',2)+
        line('M310 68V192','fine',1.6)+rain(411,95,6)+rain(388,74,3)+
        label(26,76,'西岸','start')+label(606,84,'东岸','end')+label(316,26,'主分水岭')+
        label(207,167,'背风坡')+label(405,167,'迎风坡')+pt(...[[450,143],[310,70],[171,136]][i],7);
      summary=[
       note('迎风','东坡云雾带','水汽随近海气流沿坡上升。降雨和雾滴汇入短溪，东坡高处可见常年下泄的水流。'),
       note('分流','火山高处','主岛由一座巨大的火山构成。分水岭把向两岸流动的地表径流分开，外围小岛各有独立集水区。'),
       note('背风','西坡雨影','气流越岭后下沉增温，相对湿度降低。西坡低地干季较长，沟谷多在降雨后短时通水。')
      ][i];
    }else if(kind==='lake'){
      const coast=[
        'M391 11L397 49 355 72Q305 91 304 109T384 143L425 156 392 212',
        'M322 11L297 52 240 63 223 99Q206 121 246 137L306 149 323 182 303 212',
        'M421 11L411 58 369 79Q318 98 331 113T414 138L451 177 432 212'
      ][i];
      const wet=i===1;
      svg=line('M16 11H616V212H16Z','forest',.6,'#344238')+
        line(coast+'H616V11Z','sea',2,'#1a5364')+
        line('M16 125C70 85 118 142 166 110S266 130 341 99','aqua',wet?16:8)+
        line('M130 156Q147 124 173 151T207 152Q195 190 130 167Z','sea',1.5,'#286879')+
        line('M96 57Q136 33 191 61Q173 82 122 77Z','sea',1.5,'#286879')+
        (wet?line('M157 61Q187 47 221 78T285 93M163 157Q210 131 263 135','aqua',10):'')+
        (i===0?line('M428 11H616V212H453L470 167 504 137 477 114 528 83 442 58Z','salt',1,'#a5c5c9')+
          line('M530 11L536 49 511 54 552 75M616 147L571 133 527 159 537 193','ice-cut',2):'')+
        line('M322 106Q383 71 462 108Q409 138 336 114Z','plume',1,'#9c7348aa')+
        wind('M29 118C67 94 121 139 165 110S266 130 345 99L408 102')+
        label(54,84,'支沟')+label(156,201,'滩地浅洼')+label(270,32,'湖岸')+
        label(568,112,i===0?'岸冰':'主湖','middle',i===0?'on-ice':'')+
        pt(...[[353,104],[211,137],[166,156]][i],7);
      summary=[
        note('开冻','支沟先通','融水从沟口进入湖湾。冰缘与水舌边界的位置不同，水色受到细泥、溶解物及水深共同影响。'),
        note('涨水','浅洼相连','湖岸向陆侧移动。原本分开的浅洼通过窄水道同主湖相连，鱼类可在这段时间进入滩地。'),
        note('退水','水道先断','主湖岸线退回沟口外侧，浅洼还留有积水。只凭水面面积，无法得知水道已断开多久。')
      ][i];
    }else if(kind==='sill'){
      svg=line('M14 30H617V210H14Z','sea',1,'#153542')+
        line('M14 93L65 175 135 195 192 178 250 128 280 112H340L390 155 465 184 564 170 617 125V211H14Z','ground',2,'#4b4536')+
        line('M14 112H617','fine',1.7)+label(34,22,'海面','start')+
        label(310,142,'门槛','middle','em')+label(121,150,'深盆')+label(492,148,'深盆')+
        (i===0?wind('M53 73Q180 110 271 81T575 73')+line('M556 64L575 73 552 82','aqua',2)+label(317,56,'可通行水层'):
        i===1?wind('M82 163Q158 192 207 140T187 86')+wind('M556 155Q473 189 418 142T438 76')+
          label(319,72,'浅槛阻隔')+pt(286,112,6)+pt(335,112,6):
          wind('M109 164Q182 185 220 120T190 60Q147 66 181 103T259 93T391 72T565 75')+
          line('M542 64L565 75 547 83','aqua',2)+label(213,50,'混合')+pt(218,106,5));
      summary=[
        note('上层水','通道开放','通道最浅处位于两座深盆之间。高于门槛的水有越过海床隆起的空间，实际交换量还取决于水团性质和流速。'),
        note('近底水','深盆分隔','低于门槛的水无法沿同一深度进入邻盆。表层相通的两处海域，底层的温度和盐度仍可不同。'),
        note('垂向交换','越槛通道','近底水抬升，或与上方的水混合后，部分水可越过门槛进入邻盆。确认这种交换需要取得不同深度的观测记录。')
      ][i];
    }else if(kind==='snail'){
      const steps=[209,366,531];
      const stop=[278,300,433];
      const x=steps[i];
      svg=line('M141 50H603M141 119H603M141 187H603','fine',1.2)+
        line(`M${x-63} 32h126v174h-126Z`,'period',0,'#6fb9c41d')+
        line('M278 38V201','fg',1.5)+line('M460 38V201','fine',1.5)+
        ['筑堤前','围堤以后','复查'].map((s,n)=>label(steps[n],23,s,'middle',n===i?'em':'')).join('')+
        ['潮水入湾','幼螺记录','成螺记录'].map((s,n)=>{
          const y=50+n*68.5;
          return label(20,y+7,s,'start')+line(`M141 ${y}H${stop[n]}`,'aqua',5)+
           pt(stop[n],y,5,'blue')+(x<stop[n]?pt(x,y,7):line(`M${x-9} ${y}h18`,'fg',4));
        }).join('');
      summary=[
        note('筑堤前','幼螺连续出现','成螺可在相邻沟道找到。能连续记录到幼螺的两处浅湾，才是确认种群更新的关键地点。'),
        note('围堤以后','成体仍在','潮水不再定时漫入。幼螺连续出现的记录先中断，旧湾附近一段时间内仍能见到成螺。'),
        note('复查','调查范围扩大','原址没有新记录后，调查延伸到相邻回湾与近岸水面。档案依据持续复查的结果，才将该种列为灭绝。')
      ][i];
    }else if(kind==='basin'){
      const x=[205,303,423,552][i],y=60+(x-82)*.23;
      const sy=a=>60+(a-82)*.23;
      const strip=(a,b,w,k)=>line(`M${a} ${sy(a)}L${b} ${sy(b)}`,k,w);
      svg=line('M16 52L82 60L616 183V212H16Z','ground',2,'#52443a')+
        line(`M${x} ${y}H616V183Z`,'sea',1,'#206476')+strip(x,596,7,'forest')+
        strip(85,x-30,12,'salt')+strip(x-94,x+3,[2,8,15,3][i],'pitch')+strip(x-110,x-15,3,'fg')+
        line(`M${x-51} ${y-25}V${y-61}H${x+21}`,'fg',1.5)+label(x+26,y-56,i===0?'活席':'黑膏','start','em')+
        label(84,35,'盐壳')+label(180,159,'细泥')+label(608,y-15,'水位','end')+
        line('M85 181Q236 165 354 178T575 201','stream',2.4);
      summary=[
       note('水位回升','活席扩展','季节来水稀释湖缘盐水。湿泥和浅水交界处出现暗绿褐色的活席。'),
       note('水位缓退','膏层增厚','边缘水分减少，黏性分泌物留在细泥之间，混入色素和深色矿物后形成黑边。'),
       note('旱季开始','盐壳封顶','盐壳下面的细泥仍受渗水润湿。黑膏沿上一季水边形成窄带，在此期最易辨认。'),
       note('长期干旱','收缩与破裂','地下补给中断时，软膏收缩成薄片。留下来的湿点影响下次涨水后活席恢复的范围。')
      ][i];
    }else{
      const boat=kind==='ice';
      const pts=boat?[[39,62],[156,109],[276,138],[414,181],[590,46]]:[[34,165],[145,101],[244,55],[358,136],[460,85],[585,158]];
      const names=boat?['新港','初遇浮冰','受困七日','冰崖','返港']:['河源','岩台','垭口','断层谷','出山口','灰湖'];
      const path='M'+pts.map(p=>p.join(' ')).join('L');
      svg=boat?line('M16 74H616M16 117H616M16 160H616','fine',1):line('M15 182L34 165L104 95L130 120L145 101L205 77L230 92L244 55L278 34L313 118L358 136L421 61L460 85L479 132L585 158L616 163V211H15Z','ground',1.5,'#33443e');
      svg+=line(path,'fine',2)+line('M'+pts.slice(0,i+1).map(p=>p.join(' ')).join('L'),'aqua',3);
      pts.forEach(([x,y],n)=>{svg+=pt(x,y,n===i?8:4,n===i?'loc':'blue')+label(x,boat&&n===3?y+27:y-19,names[n],'middle',i===n?'em':'')});
      const notes=boat?['改装货轮从新港出发。船上十九人。','约南纬五十五度，船首开始接触成片浮冰。','约南纬六十一度，船体被老冰夹住，第七日傍晚脱困。','约南纬七十二度，船上目视陡立的冰崖。海图未记登陆点。','大副桑塔·奥列格接管返航。次年初，十三名幸存者抵达新港。']:['沿铁木河上游旧矿道行进，河源以后须补绘工作图。','狭窄岩台只容一人通过，记录注明不宜作为铁路选线。','翻越主脊垭口，北侧陡坡通往断层谷。','雷暴后溪水急涨，小队在谷地高处等待退水。','第十日踏上最后一道山脊，北境林带进入视野。','第十四日抵达灰湖镇，全程勘路结束。'];
      summary=note(modes[kind][i],names[i],notes[i]);
    }
    return `<svg aria-label="${labels[kind][0]}示意图" role="img" viewBox="0 0 632 222">${svg}</svg><div class="fig-live" aria-live="polite">${summary}</div>`;
  }
  function make(kind){
    if(!labels[kind])return '';
    const n=first[kind],slider=range[kind];
    return `<div class="instrument" data-figure="${kind}">
      <div class="fig-head"><b>${labels[kind][0]}</b><small>图解　/　${slider?'调节数值':'分段查阅'}</small></div>
      <div class="fig-modes">${chips(kind,n)}</div>
      <div class="fig-display">${draw(kind,n,slider?.[4])}</div>
      ${slider?`<label class="fig-range">${slider[0]}<input type="range" aria-label="${slider[0]}" aria-valuetext="${slider[4]}${slider[5]}" min="${slider[1]}" max="${slider[2]}" step="${slider[3]}" value="${slider[4]}"><output>${slider[4]}${slider[5]}</output></label>`:''}
      <div class="fig-key">${labels[kind][1]}</div>
    </div>`;
  }
  function update(field){
    const kind=field.dataset.figure;
    const input=field.querySelector('input');
    if(input){const result=input.value+range[kind][5];field.querySelector('output').textContent=result;input.setAttribute('aria-valuetext',result);input.setAttribute('value',input.value)}
    const n=Number(field.querySelector('[aria-pressed=true]').dataset.state);
    field.querySelector('.fig-display').innerHTML=draw(kind,n,Number(input?.value));
  }
  // Delegation also supports an archive dialog restored from its back stack.
  document.addEventListener('click',e=>{
    const btn=e.target.closest('.instrument [data-state]');if(!btn)return;
    const el=btn.closest('.instrument');
    el.querySelectorAll('[data-state]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    update(el);
  });
  document.addEventListener('input',e=>{if(e.target.matches('.instrument input'))update(e.target.closest('.instrument'))});
  return {make,slot:(book,n)=>make(books[book]?.[n]),init(){}};
})();
