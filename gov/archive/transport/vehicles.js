/* 环山铁路车辆图鉴。图形以左端为行进方向，尺寸为版面单位。 */
const Stock=(()=>{
 const {icon,pad}=Eden;
 const list={
  pioneer:[62,'山脊号','混燃蒸汽机车','铁岭机车厂','东门镇首通段','褐煤和泥炭的含水量随产地变化。山脊号的宽火床分段配风，司炉在沿线换煤时可以分别调节。第一列客货列车从登陆城开往东门镇，随车备件和道钉放在紧靠机车的工具车里。','宿营 客 客 敞 敞 敞','首通编组'],
  heavy:[70,'重型干线机车','蒸汽牵引','铁岭机械制造厂','南麓线、北境线','环线合龙后，重型机车牵引的十二节列车驶出登陆城。连续坡道增加了制动和给水的负担。西峡口保留进峡前的制动检查，南麓几处早期水站至今仍在办理客运。','宿营 客 客 客 客 邮 邮 敞 敞 敞 敞 守','合龙首列编组'],
  cold:[92,'白漆冷藏车','风冷货车','铁岭车辆厂','新港水产快运','车轮带动轴下皮带，给车底的风冷压缩机提供动力。白漆车体减少日晒升温，厚门的压杆从外侧扣紧。新港傍晚卸下的青鱼装车后，沿线冷库按各站到达顺序接货。','冷藏 冷藏 冷藏 守','水产快运车组'],
  motor:[96,'东门试验车','架空受电','铁岭机车厂','登陆城至东门镇','东门试验段于伊顿纪元 96 年动工。机车两端各设司机室，折返时更换值乘端。受电弓在东门镇落下，继续往北原镇的旅客请换乘干线客车。','客 客 客 邮','区间试运行编组'],
  coast:[105,'东岸短途机车','水柜式蒸汽机车','铁岭机车厂','登陆城至新港','水柜贴着锅炉两侧布置，后部收存燃料，车后省去独立煤水车的位置。短车组在两端往返运行，靠近行李车的车门留给携带大件行李的旅客。','客 客 客 行李','港区常用编组'],
  coach:[105,'绿漆长途客车','绒草织物内装','铁岭车辆厂','南麓线、北境线','行李网上缘弯向车壁，黄铜扣挡住随坡道颠动的提包。靠背和坐垫的绒草面料可以拆换。夜行车的卧铺集中在同一节车厢，铺位由上车站在副联上验印。','客 客 卧铺 餐 邮','长途客车区段']
 };
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const dark='#101921',grey='#485662',edge='#a6b4af',gold='#efb969',red='#cd572b',white='#e6e1cd';
 function wheel(x,r,powered=false){
  return `<g transform="translate(${x} ${201-r})">${dot(0,0,r,edge)}${dot(0,0,r-3,dark)}
  <g class="${powered?'drive':'idle'}">${repeat(10,i=>`<path transform="rotate(${i*18})" d="M0 ${2-r}V${r-2}" stroke="${powered?'#984329':grey}" stroke-width="3"/>`)}
  <path d="M-${r-6} 0A${r-6} ${r-6} 0 0 1 ${r-6} 0" fill="none" stroke="${powered?red:grey}" stroke-width="6"/></g>
  ${dot(0,0,r*.24,edge)}${dot(0,0,3,dark)}</g>`;
 }
 function wheels(x){return `<g transform="translate(${x} 0)">${wheel(0,20)}${wheel(58,20)}${rect(-14,163,87,17,grey,4)}${rect(-6,166,70,6,dark)}${[0,58].map(v=>dot(v,179,7,'#818e92')).join('')}</g>`}
 const bars=(x,y,n,gap,h,color=dark,w=3)=>repeat(n,i=>rect(x+i*gap,y,w,h,color));
 const vents=(x,y,n,w)=>repeat(n,i=>rect(x,y+i*5,w,2,dark));
 function steam(key){
   const tank=key==='coast',old=key==='pioneer',n=old?3:4,x=225,r=old?39:32,step=old?82:68;
   let tender=`${wheels(659)}${wheels(798)}${rect(602,144,293,21,dark)}${rect(633,80,244,67,grey)}
   <path d="M645 80l20-13 41 3 45-18 56 8 18 20z" fill="${dark}"/>${rect(627,77,249,6,dark)}${rect(638,87,231,52,'#283641')}
   ${bars(645,85,8,31,55,grey,5)}${rect(633,125,244,4,red)}${rect(633,131,244,2,gold)}${rect(631,145,249,6,red)}
   ${rect(692,91,125,27,dark)}<text x="754" y="111" fill="${white}" font-size="17" letter-spacing="5" text-anchor="middle">铁　岭</text>`;
   return `<g transform="translate(${tank?96:0} 0)">${!tank?tender:''}
    ${rect(41,143,574,20,dark)}${wheel(103,20)}${wheel(147,20)}${wheel(534,22)}${wheel(580,22)}
    ${rect(109,67,412,77,'#33404a',24)}${rect(111,80,399,50,'#202b33',10)}${rect(128,74,354,4,'#63707a')}
    ${bars(149,67,7,55,67,grey,6)}${bars(146,68,7,55,67,dark)}
    ${rect(95,62,36,80,dark,7)}${rect(93,68,8,64,grey,3)}
    <path fill="${dark}" d="M130 71V57l-9-26H113V21H170V31H162L153 57V71ZM443 40h155l-5-7H448Z"/>
    ${rect(116,26,51,5,grey)}${rect(126,54,33,4,gold)}
    ${[234,342,422].map((v,i)=>rect(v,40+i*4,38,35,grey,14)+rect(v-4,58+i*2,46,8,dark)).join('')}
    ${rect(449,42,144,99,tank?'#435e5b':grey)}${rect(446,38,153,8,dark)}${rect(461,55,47,46,dark,6)}${rect(465,59,39,38,'#f3bf75',4)}
    ${rect(516,55,38,47,dark,6)}${rect(520,59,30,39,'#a6c1bd',4)}${rect(564,56,18,81,dark)}
    ${rect(466,111,83,22,old?red:dark,3)}<text fill="${white}" x="507" y="128" text-anchor="middle" font-weight="700" font-size="16">${old?'山脊号':tank?'C · 16':'T · 70'}</text>
    ${tank?rect(175,91,273,51,'#43645d',3)+rect(175,100,273,4,gold)+bars(191,94,7,38,45,'#2b403e',3)+rect(592,80,95,77,'#3d5b53')+wheel(646,21):''}
    <path fill="none" stroke="${gold}" stroke-width="3" d="M443 86H175l-26 25H89v28M567 104h12v39h31"/>
    ${rect(68,138,tank?621:537,9,red)}${rect(70,135,tank?617:531,3,gold)}
    ${repeat(n,i=>wheel(x+i*step,r,true))}
    ${rect(114,143,64,30,grey,8)}${vents(126,148,4,34)}
    <g class="rods">${rect(x-6,194-r,(n-1)*step+13,12,edge,6)}${repeat(n,i=>dot(x+i*step,200-r,4,dark))}</g>
    <path stroke="${white}" stroke-width="6" d="M157 157l124 18"/>
    ${rect(65,115,20,29,grey)}${rect(62,109,24,17,dark,4)}${rect(60,110,7,15,'#ffe6a3',3)}
    <path fill="${dark}" d="M70 159l-36 34h49v-34Z"/><path stroke="${red}" stroke-width="5" d="M37 191H85"/>
   </g>`;
 }
 function carriage(key){
    const cold=key==='cold',motor=key==='motor',c=motor?'#b84b29':cold?'#dcded2':'#30564c';
    const side=`${wheels(148)}${wheels(707)}${rect(252,145,155,36,'#27343c',4)}${rect(450,151,119,34,grey,7)}${rect(577,156,68,25,grey)}
      ${rect(51,143,813,15,dark)}${rect(76,59,764,89,c,4)}
      <path fill="${grey}" d="M69 59l18-14H821L847 59Z"/>${rect(69,57,778,6,dark)}
      ${rect(76,132,764,4,cold?'#558099':gold)}${rect(76,138,764,5,grey)}
      ${rect(42,141,31,8,grey)}${rect(841,141,31,8,grey)}`;
    if(cold)return side+`${rect(112,68,208,56,'#bbc9c6') + rect(586,68,215,56,'#bbc9c6')}
     ${bars(117,68,11,19,56,'#eef2e4',7)}${bars(590,68,11,19,56,'#eef2e4',7)}
     ${rect(358,66,197,70,grey)}${rect(362,68,189,66,white)}${rect(454,68,3,67,grey)}
     ${bars(377,69,2,155,66,grey,5)}${rect(375,101,44,6,grey)}${rect(495,101,44,6,grey)}
     ${rect(280,162,101,23,grey)}${vents(294,164,4,74)}${rect(655,79,126,32,'#384e57')}
     <text x="718" y="101" fill="${white}" text-anchor="middle" letter-spacing="3" font-size="17">冷藏 092</text>`;
    if(motor)return side+`<path d="M280 43L202 13H324M617 43L700 13H579" fill="none" stroke="${dark}" stroke-width="5"/>
      ${rect(72,68,770,40,white)}${[85,166,694,770].map(x=>rect(x,71,60,32,dark,4)+rect(x+5,74,49,24,'#87a1a0',3)).join('')}
      ${[260,364,468,572].map(x=>rect(x,68,88,44,grey)+vents(x+4,72,8,79)).join('')}
      ${rect(77,113,760,4,white)}${rect(192,39,550,7,dark)}
      ${dot(72,120,8,gold)}${dot(844,119,8,red)}
      ${rect(420,119,80,18,dark)}<text x="460" y="133" fill="${white}" font-size="15" text-anchor="middle">E · 01</text>`;
    return side+`${rect(76,66,764,4,gold)}
     ${repeat(10,i=>rect(160+i*60,75,47,34,dark,6)+rect(164+i*60,78,39,28,i%3?gold:'#afbfaf',4)+rect(180+i*60,78,3,28,grey))}
     ${[96,772].map(x=>rect(x,72,42,72,dark,3)+rect(x+3,75,36,63,'#21453f')+rect(x+8,79,26,26,gold,3)+rect(x-3,157,48,6,edge)).join('')}
     ${rect(389,111,140,18,white)}
     <text x="459" y="125" fill="${dark}" text-anchor="middle" font-weight="600" font-size="13">南原　—　登陆城</text>
     ${bars(103,39,9,86,6,grey,19)}`;
 }
 function elevation(k){
  const name=list[k][1];
  return `<svg role="img" aria-label="${name} 侧视图" viewBox="0 0 920 225" class="drawing">
    <path fill="none" stroke="#182532" stroke-width="5" d="M0 204H920"/><path stroke="#768483" stroke-width="3" d="M0 211H920"/>
    ${['cold','motor','coach'].includes(k)?carriage(k):steam(k)}
    </svg>`;
 }
 const types={宿营:'宿营工具车',客:'客车',邮:'行李邮政车',敞:'高帮敞车',守:'守车',冷藏:'冷藏车',餐:'餐车',卧铺:'卧铺车',行李:'行李车'};
 function show(key){
   if(!Object.hasOwn(list,key))key='heavy';
   const [year,name,type,plant,road,body,formation,kind]=list[key],cars=formation.split(' ');
   const wagon=n=>['客','卧铺','餐'].includes(n)?'green':n==='冷藏'?'snow':n==='敞'?'black':'brown';
   const main=document.querySelector('main');
   main.innerHTML=`<section class="wrap sub fleet"><div class="subhead"><div><div class="eyebrow">ROLLING STOCK　/　03</div><h1>机车与车厢</h1></div><span>环山铁路　/　车辆图鉴</span></div>
    <nav class="periods" aria-label="选择车辆">${Object.entries(list).map(([id,[y,n]])=>`<a href="#fleet/${id}" ${key===id?'aria-current="true"':''}><b>${pad(y)} 年</b>${n}</a>`).join('')}</nav>
    <div class="blueprint">
     <div class="drawing-label"><span>铁岭　/　${type}</span><b>NO.　${pad(Object.keys(list).indexOf(key)+1)}</b></div>
     ${elevation(key)}
     <div class="drawing-foot"><span>伊顿纪元　${year}　年</span><span>车辆侧视图</span></div>
    </div>
    <div class="vehicle-info"><article><span class="code">${plant}　/　${road}</span><h2>${name}</h2><p>${body}</p></article>
     <article class="formation"><div class="spread"><h3>${kind}</h3><strong>${cars.length} 节</strong></div><div class="wagons">${cars.map((n,i)=>`<span class="${wagon(n)}" title="${types[n]}">${pad(i+1)}</span>`).join('')}</div>
      <p>${[...new Set(cars)].map(n=>types[n]+' × '+cars.filter(b=>b===n).length).join('　·　')}</p></article>
    </div>
    <a href="${key==='coach'?'#journey/plain/landing/'+(Rail.day(Rail.now())+1):'#fleet/coach'}" class="further"><img loading="lazy" alt="绿漆客车内的绒草座椅、黄铜行李架与沿线风景" src="/eden-archive/gov/archive/transport/coach.webp"><strong>${key==='coach'?'查询南原至登陆城的班次':'走进绿漆长途客车'}　${icon('go')}</strong></a>
    <a class="related-link" href="/eden-archive/gov/library/#book/tracks"><div><small>伊顿图书馆　/　馆藏文学</small>《铁轨两端》</div>${icon('go')}</a>
    </section>`;
 }
 return {show,list};
})();

