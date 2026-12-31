const orbitRoot=''
const orbitFiles=['01-Northland','02-Southland','03-Westland','04-South pole','05-East Coast','06-Terminator']
const orbitTitles=['北地全景','南地','西陆火山','南极冰盖','北地东岸','北地晨昏线']
const $=s=>document.querySelector(s),main=$('main'),dlg=$('dialog'),pad=i=>String(i).padStart(2,'0'),icon=p=>'<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65">'+p+'</svg>',arrow=icon('<path d="M2 12h19m-7-7 7 7-7 7"/>'),pin=icon('<path d="M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="3"/>'),esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let db,f,catalogueFailed=false,section=0,season=0,auto=true,timer,stop=()=>{},back=[],mode=0
const orbital=i=>i>=41&&i<47
const title=i=>orbital(i)?orbitTitles[i-41]:i===14?'伊顿全球卫星影像':f[i].split('/').pop().replace(/\.\w+$/,'').replace(/^\d+-/,'').replace(/^([春夏秋冬])$/,'登陆城 · $1'),url=i=>(i>=41?orbitRoot:'')+'/eden-archive/gov/'+f[i],thumb=i=>orbital(i)?orbitRoot+'/eden-archive/gov/archive/orbit/'+(i-41)+'.webp':(i>=47?orbitRoot:'')+'/eden-archive/gov/'+db[f[i]],img=(i,cls='')=>'<img class="'+cls+'" src="'+thumb(i)+'" alt="'+title(i)+'">',btn=(label,action,cls='')=>'<button class="'+cls+'" onclick="'+action+'">'+label+'</button>'
$('#search').innerHTML=icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>')
$('#menu').onclick=()=>$('nav').classList.toggle('show')
$('#search').onclick=()=>find()
$('nav').innerHTML=nav.map((t,i)=>'<a href="#'+i+'" onclick="$(\'nav\').classList.remove(\'show\')">'+Eden.symbol(['archive','planet','nature','city','stars','photo'][i])+'<span>'+t+'</span></a>').join('')
;(window.edsLoad||(p=>p))(fetch(orbitRoot+'/eden-archive/gov/catalog.json?v=b4b5dca75e').then(r=>{
 if(!r.ok)throw Error('Catalog HTTP '+r.status)
 return r.json()
}).then(d=>{db=d;f=Object.keys(d);
 // Slot 11 was withdrawn. Keep the other archive IDs and skip it in map().
 if(f[11]==='伊顿历史年表.md')f.splice(11,0,null)
 delete f[11]
 if(f[16]==='伊顿洋流与潮汐示意图.png')f.splice(16,0,null)
 delete f[16]
 if(f[40]?.includes('伊顿实景图集/'))f.splice(40,0,null)
 delete f[40]
 f.splice(41,0,...orbitFiles.map(n=>"Eden_Orbit/renders/"+n+".png"))
 Editorial.init();onhashchange=route;route()
 Eden.loadBooks().then(refreshSearch)
})).catch(()=>{
 catalogueFailed=true
 window.edsError?.()
 refreshSearch()
})
const still=matchMedia('(prefers-reduced-motion: reduce)')
let changing,revision=0
function switchView(name,dir,paint){
 const ticket=++revision
 changing?.skipTransition()
 document.documentElement.dataset.direction=dir<0?'back':'forward'
 if(still.matches||!window.edsTurn||!main.firstChild){changing=null;delete document.documentElement.dataset.motion;paint();return}
 document.documentElement.dataset.motion=name
 const effect=window.edsTurn(()=>{if(revision===ticket)paint()},name==='filter'?dir:0)
 changing=effect
 effect.ready.catch(()=>{})
 effect.finished.finally(()=>{
  if(changing===effect){changing=null;delete document.documentElement.dataset.motion}
 })
}
function selectTab(list,index,cls){
 const buttons=Array.from(document.querySelectorAll(list))
 const old=buttons.find(el=>el.classList.contains(cls))?.getBoundingClientRect()
 buttons.forEach((el,i)=>{
  el.classList.toggle(cls,index===i)
  if(i===index)el.setAttribute('aria-current','page')
  else el.removeAttribute('aria-current')
 })
 const active=buttons[index]
 if(!active||!old?.width||still.matches)return
 const rect=active.getBoundingClientRect()
 if(!rect.width)return
 if(Math.abs(rect.bottom-old.bottom)>3){
  for(const prop of ['--from-x','--from-y','--from-width'])active.style.removeProperty(prop)
  return
 }
 active.style.setProperty('--from-x',(old.left-rect.left)+'px')
 active.style.setProperty('--from-y',(old.bottom-rect.bottom)+'px')
 active.style.setProperty('--from-width',old.width/rect.width)
}
function route(){
 const [page,topic]=location.hash.slice(1).split('/')
 const next=/^[0-5]$/.test(page)?Number(page):0
 const direction=next-section
 switchView('page',direction,()=>{
  // The search dialog can be opened before the initial catalog request completes.
  const keepSearch=!main.firstElementChild&&dlg.open&&$('#q')
  stopRack();stop();clearInterval(timer)
  if(!keepSearch)dlg.close()
  section=next
  selectTab('nav a',section,'active')
  document.body.className='page'+section
  main.scrollTop=0
  if(section===0)home()
  else if(section===1)stop=planet(topic)
  else library()
  if(keepSearch)results()
  else if(topic)Editorial.point(topic,section)
 })
}
// Pixel anchors on the four registered 1672 × 941 panoramas.
const panorama={width:1672,height:941,landmarks:[
 [680,164,'记忆圣殿'],[1190,233,'议会大厦'],[1334,471,'河滨钟楼']
]}
function home(){
 main.innerHTML='<div id="scene"><div class="sky-plane">'+[36,37,38,39].map(i=>'<img src="'+url(i)+'" alt="'+title(i)+'">').join('')+'<div id="marks"></div></div></div><div class="shade"></div><div class="hero"><div class="kicker"><i></i>新太阳系　/　第四行星</div><h1>EDEN</h1><h2>伊顿文明档案馆</h2><a href="#1" class="cta">探索伊顿'+arrow+'</a></div><footer><button class="place" onclick="entry(0)">'+pin+'<span>登陆城<small>北地东岸　 / 　伊顿纪元 105 年</small></span></button><div class="seasons">'+[...'春夏秋冬'].map((s,i)=>btn(img(i+36)+'<span>'+s+'</span>','choose('+i+',true)')).join('')+'<button id="play" onclick="auto=!auto;choose(season)"></button></div></footer>'
 const scene=$('#scene'),plane=scene.querySelector('.sky-plane')
 const {width,height,landmarks}=panorama
 const pins=landmarks.map(([x,y,name],i)=>{
   const pin=document.createElement('button')
   pin.className='mark'
   pin.style.left=x/width*100+'%'
   pin.style.top=y/height*100+'%'
   pin.setAttribute('aria-label',name)
   pin.innerHTML='<span>'+name+'</span>'
   pin.onclick=()=>land(i)
   scene.querySelector('#marks').append(pin)
   return pin
 })
 // Cover once for the entire image and annotation layer, including when a
 // breakpoint, the header or a split view changes the photograph's aperture.
 function fit(){
   const box=scene.getBoundingClientRect()
   const scale=Math.max(box.width/width,box.height/height)
   plane.style.width=width*scale+'px'
   plane.style.height=height*scale+'px'
   const frame=plane.getBoundingClientRect()
   pins.forEach((pin,i)=>{
     const [x,y]=landmarks[i]
     const left=frame.left+x*scale,top=frame.top+y*scale
     const inset=18
     pin.hidden=left<box.left+inset||left>box.right-inset||top<box.top+inset||top>box.bottom-inset
     pin.classList.toggle('below',top<box.top+60)
     pin.style.setProperty('--shift',Math.min(0,box.right-left-56)+'px')
   })
 }
 fit()
 const observe=new ResizeObserver(fit)
 observe.observe(scene)
 stop=()=>observe.disconnect()
 Editorial.homeLinks();if(still.matches)auto=false;choose(season);timer=setInterval(()=>{if(auto&&!dlg.open&&!document.hidden)choose((season+1)%4)},15000)
}
function land(i){panel('<article><div class="kicker">登陆城　/　地标 0'+(i+1)+'</div><h2>'+panorama.landmarks[i][2]+'</h2><img class="land" style="object-position:'+['30%','80%','100%'][i]+' top" src="'+url(36+season)+'"><p>'+['记忆圣殿是北高地方舟号遗址的名称。前部龙骨、中部的部分承重骨架及尾部推进段仍保存在此。流浪时代纪念馆负责遗址保护与远航资料的收藏、研究和展示。','议会大厦位于台地老城。低矮的厅室沿台地横向排列，短跨屋盖由成列肋墙支承。复苏纪元316年，议会通过重返太空的长期建设计划。','河滨钟楼位于下层站区，承担城市报时功能。钟面高于沿岸的站房和仓库，从河道与铁路线均可辨认。'][i]+'</p>'+(i===0?'<a class="row" href="/eden-archive/gov/memorial/#ark">流浪时代纪念馆　/　方舟遗址　↗</a>':'')+(i===1?'<a class="row" href="/eden-archive/gov/council/">伊顿议会　↗</a>':'')+btn('登陆城概览 '+arrow,'entry(0)','row')+'</article>')}
function choose(i,m){season=i;if(m)auto=false
 document.querySelectorAll('#scene img,.seasons button:not(#play)').forEach((a,j)=>a.classList.toggle('on',j%4===i))
 $('#play').innerHTML=auto?'Ⅱ':'▶';$('#play').ariaLabel=auto?'暂停轮播':'自动轮播'}
let closingPanel=null
dlg.addEventListener('close',()=>{if(!dlg.open&&/^#[023]\//.test(location.hash))history.replaceState(null,'','#'+section)})
function dismissPanel(){
 if(!dlg.open||closingPanel)return
 if(still.matches){dlg.close();return}
 dlg.classList.add('closing')
 const exit=dlg.getAnimations().find(a=>a.animationName==='panel-out')
 closingPanel=exit
 function finish(){
  if(closingPanel!==exit)return
  closingPanel=null;dlg.close();dlg.classList.remove('closing')
 }
 if(exit)exit.finished.then(finish,finish)
 else finish()
}
dlg.addEventListener('cancel',e=>{e.preventDefault();dismissPanel()})
function panel(html,init=()=>{},remember=true){
 closingPanel=null
 dlg.classList.remove('closing')
 if(!dlg.open){back=[];dlg.showModal()}else{
  dlg.classList.remove('closing')
  if(remember)back.push([dlg.innerHTML,dlg.scrollTop])
 }
 dlg.innerHTML='<div class="tools">'+(back.length?btn('←　返回','previous()'):'<small>EDEN　 /　 ARCHIVE</small>')+btn('×','dismissPanel()','close')+'</div>'+html;dlg.scrollTop=0;init()
}
function previous(){let [h,y]=back.pop();dlg.innerHTML=h;dlg.scrollTop=y;if($('#q')){ $('#q').value=query;results() }}
dlg.onclick=e=>{if(e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left)dismissPanel()
 let a=e.target.closest('a');if(!a)return
 let k=f.indexOf(decodeURIComponent(a.pathname.slice('/eden-archive/gov/'.length)));if(k>=0){e.preventDefault();openFile(k,a.hash.slice(2))}}
function fileButton(i){return btn('<span>'+title(i)+'</span>'+arrow,'openFile('+i+')','row')}
const satellite=i=>i===14||i===15||orbital(i)
const groundArt={
 '登陆城':[65,53,30],'穗城':[66,54,32],'西港':[67,55,34],
 '铁岭与内陆干盆地':[56,24],'北境针叶林与灰湖':[57,26],'西港半岛与海湾':[58,28],
 '三大陆与南极冰盖':[52,25],'气候与陆地水系':[50,27],'海底地形与环流':[28,29],
 '六足动物与林下生境':[48,23],
 '新港':[68,59,31,47],'南原':[70,61,35,49],'铁岭':[69,60,33,51],'沿岸风暴与交通建设':[47,31],
 '重力与建筑':[49,35],'环线铁路与地区供电':[49,35],'两河河口湿地':[22,50],
 '东岸绒草原':[62,21],'中央高地山谷':[63,25],'北地南部低纬河谷':[64,27],
 '登陆山脉铁木林':[23,48],'环境改造与物种更替':[48,22]
}
function stellarPlate(t){
 const dual=t==='波洛与因特德'
 const bodies=dual?['polo','interd']:['sol','charred']
 return `<span class="stellar-plate ${dual?'lunar':'solar'}" aria-hidden="true">${bodies.map(id=>`<img src="/eden-archive/gov/space/plates/${id}.webp" alt="">`).join('')}<small>${dual?'S01  /  S02':'NS  /  P01'}</small></span>`
}
function entry(i){panel(Editorial.entryView(i))}
let target=-1
function locate(i){dlg.close();if(section===1)fly(i);else{target=i;location.hash='1'}}
function referenceURL(i,term=''){
 const id='ref'+pad(i===12?12:i+1)
 return '/eden-archive/gov/library/#'+(term?'match/'+id+'/'+encodeURIComponent(term):'read/'+id+'/1')
}
function openFile(i){if(i>12)return photo(i);location.href=referenceURL(i)}
function photo(i,stack=true,series=0){
 const local=series===1?[89,77,88,82]:series===2?[81,65,86,87,71,53,30]:null
 const group=local?.includes(i)?local:i>=36&&i<=39?[36,37,38,39]:satellite(i)?f.map((_,k)=>k).filter(satellite):opticalSets.find(set=>set?.includes(i))||[i]
 const pos=group.indexOf(i)
 if(pos<0)return
 const adjacent=step=>group[(pos+step+group.length)%group.length]
 const caption=(series===1||[86,87,88,89].includes(i))&&imageNotes[i]
 const seriesNote=caption?'<p class="series-note">'+imageNotes[i]+'</p>':''
 panel('<div class="viewer'+(caption?' captioned':'')+'"><div><img alt="'+title(i)+'" src="'+url(i)+'" onclick="this.classList.toggle(\'zoom\')"></div><aside>'+btn('←','photo('+adjacent(-1)+',false,'+series+')')+title(i)+btn('→','photo('+adjacent(1)+',false,'+series+')')+'</aside>'+seriesNote+'</div>',undefined,stack)}
// Gallery order is independent of the original optical image group IDs.
const galleryModes=[3,2,4,1]
function library(m=3,filter=false){
 const tab=galleryModes.indexOf(m)
 if(filter){
  if(m===mode&&!changing)return
  switchView('filter',tab-galleryModes.indexOf(mode),()=>{
   selectTab('.tabs button',tab,'sel')
   renderCards(m)
  })
  return
 }
 const names=['城市影像','生态影像','勘察与纪实','地图与图解'],symbols=['city','nature','compass','map']
 const tabs=galleryModes.map((id,i)=>`<button type="button" onclick="library(${id},true)" aria-label="${names[i]}，${opticalSets[id].length} 组" data-short="${['城市','生态','纪实','图解'][i]}">${Eden.symbol(symbols[i])}<span>${names[i]}</span><small>${pad(opticalSets[id].length)}</small></button>`).join('')
 main.innerHTML=`<section><div class="kicker"><i></i>EDEN　 /　 ${en[section]}</div><h2>${nav[section]}</h2>${section===5?`<div class="tabs">${tabs}</div><a class="to-rack" href="/eden-archive/gov/library/#rack">${Eden.symbol('shelf')}<span>图书馆书架</span>${Eden.icon('go')}</a>`:''}<div class="grid"></div></section>`
 if(section===4) $('.grid').insertAdjacentHTML('beforebegin',`<a class="space-door" href="/eden-archive/gov/space/">
  <img src="/eden-archive/gov/space/plates/fasnet.webp" alt="法斯内特与环带示意">
  <div><small>伊顿太空探索总局　 /　 公开星表</small><strong>新太阳系</strong><span>恒星 01　 行星 10　 天然卫星 13</span></div>
  <b>查阅星表　${Eden.icon('go')}</b></a>`)
 if(section===5)selectTab('.tabs button',tab,'sel')
 renderCards(m)
}
function renderCards(m){
 mode=m
 const grid=$('.grid')
 stopRack()
 if(section===5){
  grid.parentElement.classList.add('readingRoom')
  grid.classList.add('onRack')
  return lightTable(grid,m)
 }
 if(section===4){
  grid.innerHTML=entries.map(({cat,title},i)=>cat===section?btn(stellarPlate(title)+'<strong>'+title+arrow+'</strong>','entry('+i+')','card'):'').join('')
  return
 }
 grid.innerHTML=entries.map(({cat,pic,title},i)=>cat===section?card(groundArt[title]?.[0]??pic,title,'entry('+i+')'):'').join('')
 if(section===2||section===3)Editorial.guide(section,grid)
 if(section!==5&&!still.matches){
  const rotating=Array.from(grid.children).map((el,i)=>[el,groundArt[entries.filter(e=>e.cat===section)[i].title]]).filter(([,pool])=>pool)
  let cursor=0
  if(rotating.length)timer=setInterval(()=>{
   if(dlg.open||document.hidden)return
   const [el,pool]=rotating[cursor++%rotating.length]
   if(el.hidden||pool.length<2||el.matches(':hover,:focus-within'))return
   const current=el.querySelector('img'),next=pool[(pool.findIndex(id=>current.src.endsWith(thumb(id)))+1)%pool.length]
   if(next===undefined)return
   const image=new Image()
   image.onload=()=>{
    if(!el.isConnected)return
    current.src=image.src;current.alt=title(next)
    current.animate([{opacity:.55},{opacity:1}],{duration:850})
   }
   image.src=thumb(next)
  },5500)
 }
 Array.from(grid.children).forEach((el,i)=>el.style.setProperty('--delay',Math.min(i,8)*32+'ms'))
}
function card(i,t,action){return btn(img(i)+'<strong>'+t+arrow+'</strong>',action,'card')}
let query=''
function find(){query='';panel('<article><h2>搜索档案</h2><input id="q" placeholder="城市、机构、书名或文献全文" oninput="results()"><div id="results"></div></article>',()=>{$('#q').focus();results()})}
function refreshSearch(){if(dlg.open&&$('#q'))results()}
function results(){
 const list=$('#results')
 if(catalogueFailed){
  list.removeAttribute('aria-busy')
  list.innerHTML='<p role="alert">馆藏目录加载失败</p>'+btn('重新载入','location.reload()','row')
  return
 }
 if(!f){
  if(!list.hasAttribute('aria-busy')){
   list.setAttribute('aria-busy','true')
   list.innerHTML='<p role="status">正在载入馆藏目录…</p>'
  }
  return
 }
 list.removeAttribute('aria-busy')
 Editorial.searchAll()
}
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='/'&&!dlg.open){e.preventDefault();find()}if($('.viewer')&&dlg.open&&['ArrowLeft','ArrowRight'].includes(e.key))$('.viewer aside').children[+(e.key==='ArrowRight')].click()})
let stopRack=()=>{}
const opticalSets=[
 null,
 [13,17,18,19,20],
 [21,22,23,24,25,26,27,28,29,48,50,52,56,57,58,62,63,64],
 [30,31,32,33,34,35,36,47,49,51,53,54,55,59,60,61,65,66,67,68,69,70]
]
 const opticalPosition=[0,2,2,16]
const imageNotes={
 13:'暖流与冷流沿岸分布，山脉两侧的降水差异清晰可辨。',
 17:'图中箭线标示主要洋流的流向及近岸潮汐分区。',
 18:'东大洋中脊由数段彼此错开的深水脊组成。',
 19:'分水岭两侧的河道分别汇入沿海平原与内陆盆地。',
 20:'图中并列展示六足动物各对附肢的形态。',
 21:'绒草沿海蚀台地成片生长，低处沟谷间分布着农田。',
 22:'潮水退去后，潮沟与泥滩交错分布在河口。',
 23:'宽厚的铁木树干支撑低展的树冠，林下溪流穿过岩苔。',
 24:'降水稀少的内陆盆地与铁岭山麓相接。',
 25:'高地溪流沿山谷下切，林带在雾线附近逐渐变矮。',
 26:'针叶林沿灰湖岸线延伸，林地之间散布着小型湖泊。',
 27:'低纬河谷的植被沿河岸向两侧坡地展开。',
 28:'岬角与岩崖将半岛岸线分隔成一系列避风湾。',
 29:'东大洋近岸的浅水带随潮位变化周期性露出。',
 30:'首都沿铁木河北岸的三层台地展开，河滨站区位于最低一层。',
 31:'三道沉箱防波堤围护港池，仓库与轨道沿岸排列。',
 32:'圆筒粮仓建在高于浅滩的平台上，连接农田、铁路与河港。',
 33:'矿井、机修厂和冶炼区沿矿脉分布，住区依山分层修筑。',
 34:'长峡河北岸的屋舍沿坡叠建，狭长的平地留给码头和主街。',
 35:'铁路编组线横贯平原，预制住宅与厂区分列站场两侧。',
 36:'春雨初歇，台地石墙上方的铁木开始抽叶。',
 37:'铁木河进入涨水期，沿岸水面因上游来沙而呈褐色。',
 38:'台地林带转红，树冠一直延伸至河滨码头。',
 39:'冬季海雾沿铁木河进入下层站区。',
 47:'港区起重设备将预制沉箱吊放至防波堤施工段。',
 48:'晨光穿过低展的铁木树冠，照亮溪岸裸露的根系。',
 49:'站房屋面分段吊装，短跨外肋直接支承在站台基础上。',
 50:'退潮后的水流沿潮沟汇集，在三角洲滩面留下分汊水道。',
 51:'轧钢车间沿谷底轨道排列，山坡上方为分层住区。',
 52:'海岸玄武岩柱向海面延伸，云带横贯西陆火山缓坡。',
 53:'北高地的记忆圣殿仍保留方舟号的部分承重骨架。沿台地增建的成列支承将遗存的重量传至岩基。',
 54:'穗城粮仓、轨道与装卸场共用一座高出浅滩的平台。粮食在仓脚经低位输送廊转入河船。',
 55:'长峡河北岸的住宅依岩坎叠建。同一栋房屋的上下层入口分别通向不同标高的坡道。',
 56:'短时降雨过后，浅沟两侧的草本先行返青。储水的瓶树散布在沟外较干的砾坡上。',
 57:'林间融水沿支沟汇入灰湖。支沟口已见开阔水面，背风岸边仍有薄冰。',
 58:'退潮后，岩缝间的海水汇成潮池。较高处的贝类闭合厚甲，低处的藻丛仍浸在水中。',
 59:'海事学院位于港区北侧的低丘。从观测台向东南望，三道防波堤之间的航道清晰可见。',
 60:'铁岭工厂夜校的课桌上陈列着传动部件。透过教室的长窗，可以望见坡地住区和谷底的冶炼区。',
 61:'站北街道与铁路垂直。沿街住宅采用浅色波洛丝预制板，板缝与外肋按固定间距重复排列。',
 62:'绒草成熟后，种子连同细长的绒纤维一起脱落，随海风散向台地内侧。',
 63:'雾线附近，低矮枝丛贴着岩面连成草垫。急流绕过石块，背水一侧的细沙和落叶沉积在石缝里。',
 64:'枯水期，河谷高处的草坡逐渐干燥。壳兽沿缓坡回到旧河道旁，在浅塘边取食。',
 65:'百货商店临站前广场而建。透过沿街雨棚之间的空隙，可以望见车站钟楼和上层台地的方舟号舰壳。',
 66:'中央粮仓附近的商铺多为两至三层。底层临街营业，楼上用作库房或办事处。成袋粮食经二层吊货口装卸。',
 67:'西港主街与海岸平行。公共食堂供应近岸渔获和本地野味，也出售用瓶树汁发酵制成的微酸饮品。',
 68:'坞内排水后，船体由坞底支墩承托。检修人员可沿船底两侧的通道抵达螺旋桨和舵部。',
 69:'铁岭机械制造区生产小型蒸汽牵引车。车辆运抵新港后，用于牵引在各码头间转运货物的平板车。',
 70:'南原铁路以南的轻工业区分布着纺织厂和仓场。天窗为成排的织机提供采光，织成的布匹卷装后送往库房。'
}
function lightTable(grid,m){
 const ids=opticalSets[m],last=ids.length-1,map=m===1
 const kind=['','地图与图解','生态影像','城市影像','勘察与纪实'][m],prefix=['','AT','NE','CT','EX'][m]
 const name=i=>ids[i]===36?'登陆城四季':title(ids[i]).replace(/^伊顿全球/,'').replace(/^伊顿六足/,'六足')
 let seasonIndex=0
 const code=i=>prefix+'  /  '+pad(i+1)
 grid.innerHTML=`<div class="optic type${m}" tabindex="0" aria-label="${kind}">
 ${map?'<div class="deskLabel"><b>电子测绘桌</b><small>EDEN　 /　 CARTOGRAPHY</small></div>':''}
 ${map?'<div class="deskSerial"><i></i>EA — 06　 /　 AT</div>':''}
 <div class="transport">${map?'<div class="belt"></div>':''}
 ${ids.map((id,i)=>`<button class="negative" tabindex="-1" aria-label="${name(i)}">
 ${map?'<span class="slideTop"><b>'+code(i)+'</b><em>'+kind+'</em></span>':''}
 <span class="window"><img draggable="false" src="${thumb(id)}" alt=""></span>
 ${map?'<span class="slideBottom"><b>'+name(i)+'</b><i></i></span>':''}
 <span class="grip"></span><span class="grip rightGrip"></span></button>`).join('')}</div>
 <div class="deskIndex">${ids.map((id,i)=>`<button aria-label="定位${name(i)}">${map?'':'<img src="'+thumb(id)+'" alt="" draggable="false">'}${pad(i+1)}</button>`).join('')}</div>
 <div class="deskFoot"><div aria-live="polite"><small></small><h3></h3></div>${map?'':'<p class="printNote"></p>'}
 <div class="deskKeys"><button aria-label="上一张">←</button><button aria-label="下一张">→</button><button>${map?'展开图件':'展开影像'}　↗</button></div></div>
 <dialog class="projection" aria-label="${kind}查阅"><div class="projectView"><img alt="" draggable="false"></div>
 <div class="projectTools"><span></span><button aria-label="缩小">−</button><button aria-label="复位">100%</button><button aria-label="放大">＋</button><button aria-label="关闭影像">×</button></div>
 <div class="projectMeta"><button aria-label="上一幅">←</button><div><b></b><p></p></div><button aria-label="下一幅">→</button></div></dialog></div>`
 const desk=grid.firstChild,track=desk.querySelector('.transport'),slides=[...desk.querySelectorAll('.negative')]
 const ticks=[...desk.querySelectorAll('.deskIndex button')],foot=desk.querySelector('.deskFoot')
 const [prev,next,expand]=foot.querySelectorAll('button')
 const screen=desk.querySelector('dialog'),view=screen.querySelector('.projectView'),picture=view.firstChild
 const [minus,reset,plus,close,before,after]=screen.querySelectorAll('button')
 const seasonBar=document.createElement('div')
 seasonBar.className='seasonBar'
 seasonBar.hidden=true
 screen.querySelector('.projectMeta b').after(seasonBar)
 for(const [j,label] of [...'春夏秋冬'].entries()){
  const key=document.createElement('button')
  key.textContent=label
  key.onclick=()=>turn(0,j)
  seasonBar.append(key)
 }
 let index=opticalPosition[m],pos=index,raf=0,speed=0,drag=null,moved=false,lastTime=0,edgeTimer=0
 const clamp=v=>Math.min(last,Math.max(0,v))
 function paint(){
  slides.forEach((el,i)=>{
   const d=i-pos,a=Math.abs(d),side=Math.sign(d)
   const x=side*(Math.min(1,a)*94+Math.max(0,a-1)*66)
   el.style.transform=map?'translate(-50%,-50%) translateX('+x+'%) translateY('+Math.min(1,a)*9+'%) perspective(1200px) rotateY('+(-side*Math.min(a,1)*30)+'deg) rotateX('+Math.min(a,1)*5+'deg) scale('+(1-Math.min(a,2)*.20)+')':
    'translate(-50%,-50%) translateX(calc('+(d*100)+'% + '+(d*26)+'px)) scale('+(1-Math.min(a,1)*.055)+')'
   el.style.zIndex=String(100-Math.round(a*10))
   el.style.visibility=a>3?'hidden':'visible'
   el.style.setProperty('--exposure',map?Math.max(.36,1-a*.46):Math.max(.25,1-a*.65))
  })
  track.style.setProperty('--feed',(-pos*86)+'px')
 }
 function select(n){
  index=opticalPosition[m]=clamp(n)
  slides.forEach((el,i)=>{
   el.classList.toggle('selected',i===index)
   ticks[i].setAttribute('aria-pressed',String(i===index))
  })
  alignTick()
  foot.querySelector('h3').textContent=name(index)
  foot.querySelector('small').textContent=kind+'　 /　'+code(index)+'　—　'+pad(ids.length)+(ids[index]===36?'　组图 · 4 幅':'')
  if(!map)foot.querySelector('.printNote').textContent=ids[index]===36?'春、夏、秋、冬四幅影像均从铁木河南岸望向老城。':imageNotes[ids[index]]
  prev.disabled=before.disabled=!index
  next.disabled=after.disabled=index===last
  expand.textContent=ids[index]===36?'展开组图　↗':map?'展开图件　↗':'展开影像　↗'
  const selected=slides[index].querySelector('img')
  const src=url(ids[index]===36?36+seasonIndex:ids[index])
  if(selected.getAttribute('src')!==src)selected.src=src
 }
 function alignTick(){
  const tick=ticks[index],strip=tick.parentElement
  if(strip.scrollWidth>strip.clientWidth){
   strip.scrollTo({left:tick.offsetLeft+(tick.offsetWidth-strip.clientWidth)/2,behavior:still.matches||drag||speed?'instant':'smooth'})
  }
 }
 function animate(now){
  const dt=Math.min(50,now-lastTime);lastTime=now
  if(speed){
   pos=clamp(pos+speed*dt/1000)
   if(Math.round(pos)!==index)select(Math.round(pos))
   if(pos===last||pos===0)speed=0
  }else if(!drag){
   pos+=(index-pos)*(1-Math.exp(-dt/85))
   if(Math.abs(index-pos)<.001)pos=index
  }
  paint()
  raf=!drag&&(speed||pos!==index)?requestAnimationFrame(animate):0
 }
 function run(){
  if(still.matches){pos=index;paint();return}
  if(!raf){lastTime=performance.now();raf=requestAnimationFrame(animate)}
 }
 function halt(){clearTimeout(edgeTimer);edgeTimer=0;speed=0;run()}
 function jump(n){halt();select(n);run()}
 slides.forEach((el,i)=>{
  el.onclick=()=>{if(!moved)i===index?open():jump(i)}
  ticks[i].onclick=()=>jump(i)
 })
 prev.onclick=()=>jump(index-1);next.onclick=()=>jump(index+1);expand.onclick=open
 let wheel=0,scrollAt=-Infinity,rate=0
 track.onwheel=e=>{
  if(e.ctrlKey)return
  e.preventDefault();halt()
  if(performance.now()-scrollAt<160)return
  const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
  wheel=wheel*delta<0?delta:wheel+delta
  if(Math.abs(wheel)>18||e.deltaMode){jump(index+Math.sign(wheel));scrollAt=performance.now();wheel=0}
 }
 track.onpointerdown=e=>{
  if(e.button!==0)return
  halt();moved=false;drag={x:e.clientX,start:pos,id:e.pointerId}
 }
 track.onpointermove=e=>{
  if(drag){
   if(e.pointerId!==drag.id)return
   const dx=e.clientX-drag.x
   if(!moved&&Math.abs(dx)<6)return
   moved=true;track.setPointerCapture(e.pointerId)
   pos=clamp(drag.start-dx/(slides[0].offsetWidth*.72))
   if(Math.round(pos)!==index)select(Math.round(pos))
   paint();return
  }
  if(e.pointerType!=='mouse'||e.buttons||still.matches||screen.open||dlg.open)return
  const x=e.clientX/innerWidth,depth=1-Math.min(x,1-x)/.135
  if(depth<=0)return halt()
  rate=(x<.5?-1:1)*(.55+depth*3)
  if(speed)speed=rate
  else if(!edgeTimer)edgeTimer=setTimeout(()=>{edgeTimer=0;speed=rate;run()},190)
 }
 function release(){drag=null;halt()}
 track.onpointerup=track.onpointercancel=release
 track.onpointerleave=()=>{if(!drag||!moved)release()}
 window.addEventListener('blur',release)
 let motion=[],closing=false,scale=1,pan=null
 function zoom(value){
  scale=Math.min(5,Math.max(1,value))
  reset.textContent=Math.round(scale*100)+'%'
  picture.style.width=picture.style.height=scale*100+'%'
  picture.style.cursor=scale===1?'zoom-in':'grab'
  view.scrollLeft=(view.scrollWidth-view.clientWidth)/2
  view.scrollTop=(view.scrollHeight-view.clientHeight)/2
 }
 function load(){
  const grouped=ids[index]===36,id=grouped?36+seasonIndex:ids[index]
  seasonBar.hidden=!grouped
  Array.from(seasonBar.children).forEach((el,j)=>el.setAttribute('aria-pressed',String(j===seasonIndex)))
  picture.src=url(id);picture.alt=grouped?title(id):name(index);zoom(1)
  screen.querySelector('.projectTools span').textContent=kind+'　 /　'+code(index)
  screen.querySelector('.projectMeta b').textContent=name(index)
  screen.querySelector('.projectMeta p').textContent=imageNotes[id]
 }
 function flight(){
  const box=slides[index].querySelector('.window').getBoundingClientRect()
  const source=slides[index].querySelector('img')
  const ratio=source.naturalWidth/source.naturalHeight||16/9
  const fit=Math.min(innerWidth/ratio,innerHeight)
  const factor=(map?Math.min:Math.max)(box.width/ratio,box.height)/fit
  const small='translate('+(box.left+box.width/2-innerWidth/2)+'px,'+(box.top+box.height/2-innerHeight/2)+'px) scale('+factor+')'
  const crop='inset('+Math.max(0,(innerHeight-box.height/factor)/2)+'px '+Math.max(0,(innerWidth-box.width/factor)/2)+'px)'
  const opts={duration:still.matches?1:1140,fill:'both'}
  motion=[
   view.animate([{transform:small,clipPath:crop,opacity:0,offset:0},{transform:small,opacity:0,offset:.14},{transform:small,opacity:1,offset:.19,easing:'ease-out'},
    {transform:small+' translateY(-4%) scale(1.07)',clipPath:crop,offset:.39,easing:'cubic-bezier(.3,0,.16,1)'},{transform:'none',clipPath:'inset(0px)',offset:.81},{transform:'none',clipPath:'inset(0px)'}],opts),
   screen.animate([{backgroundColor:'transparent'},{backgroundColor:'transparent',offset:.18},{backgroundColor:'#060b10',offset:.72},{backgroundColor:'#060b10'}],opts),
   ...[screen.querySelector('.projectTools'),screen.querySelector('.projectMeta')].map(el=>el.animate([{opacity:0},{opacity:0,offset:.78},{opacity:1}],opts))
  ]
 }
 function open(){
  if(screen.open)return
  halt();pos=index;paint();load()
  desk.classList.add('unlocked');screen.showModal();zoom(1);flight()
 }
 function turn(d,frame){
  if(closing)return
  if(ids[index]===36&&(frame!==undefined||seasonIndex+d>=0&&seasonIndex+d<4)){
   seasonIndex=frame??seasonIndex+d;d=0
  }else if(ids[index+d]===36)seasonIndex=d>0?0:3
  if(closing||index+d<0||index+d>last)return
  motion.forEach(a=>a.cancel());jump(index+d);pos=index;paint();load()
  flight();motion.forEach(a=>a.finish())
  if(!still.matches)picture.animate([{opacity:.25},{opacity:1}],{duration:300})
 }
 function shut(){
  if(closing||!screen.open)return
  closing=true;zoom(1)
  const returning=motion.filter(a=>a.currentTime>0)
  returning.forEach(a=>{a.playbackRate=-1.35;a.play()})
  Promise.allSettled(returning.map(a=>a.finished)).then(()=>{
   screen.close();desk.classList.remove('unlocked')
   motion.forEach(a=>a.cancel());motion=[];closing=false
  })
 }
 screen.oncancel=e=>{e.preventDefault();shut()}
 close.onclick=shut;before.onclick=()=>turn(-1);after.onclick=()=>turn(1)
 minus.onclick=()=>zoom(scale/1.4);plus.onclick=()=>zoom(scale*1.4);reset.onclick=()=>zoom(1)
 view.onwheel=e=>{e.preventDefault();zoom(scale*(e.deltaY<0?1.15:1/1.15))}
 view.onpointerdown=e=>{pan=[e.clientX,e.clientY,view.scrollLeft,view.scrollTop];view.setPointerCapture(e.pointerId)}
 view.onpointermove=e=>{if(pan){view.scrollLeft=pan[2]+pan[0]-e.clientX;view.scrollTop=pan[3]+pan[1]-e.clientY}}
 view.onpointerup=e=>{
  if(pan&&Math.hypot(e.clientX-pan[0],e.clientY-pan[1])<5)zoom(scale===1?2:1)
  pan=null
 }
 view.onpointercancel=()=>pan=null
 function keys(e){
  if(dlg.open||e.target.tagName==='INPUT')return
  if(screen.open&&e.key==='/'){e.preventDefault();e.stopPropagation()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();const d=e.key==='ArrowLeft'?-1:1
   screen.open?turn(d):jump(index+d)
  }else if(!screen.open&&e.key==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();open()}
 }
 document.addEventListener('keydown',keys,true)
 window.addEventListener('resize',alignTick)
 stopRack=()=>{
  window.removeEventListener('resize',alignTick)
  clearTimeout(edgeTimer);cancelAnimationFrame(raf);window.removeEventListener('blur',release)
  document.removeEventListener('keydown',keys,true)
  motion.forEach(a=>a.cancel());if(screen.open)screen.close()
  stopRack=()=>{}
 }
 select(index);paint()
}
