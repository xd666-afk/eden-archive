(()=>{
const home=document.querySelector('main'),extra=$('#extra'),stand=$('#standards')
const sections={supply:'计量器具供应',campus:'研究综合体',calendar:'月相与节令历表',service:'仪器送检指南'}
const labs=[
 ['悬摆大厅','从水庭进入计量局','沿水面上的橙色中线望向玻璃大厅，悬摆下方的圆环就是公共参观路线的起点。面向大厅，左侧连廊通往公共温室，右侧沿窗长廊可看到长度实验室。','大厅里的摆有什么用？','它展示摆动平面相对于地面的缓慢偏转。地面的刻线供不同班次的访客对照。全境统一时间由授时室的钟组维持。'],
 ['长度实验室','沿着一条光路比对两把尺','轨道接缝量具和港口起重机的测距器都以格给出读数。长度实验室把移动反射镜的位移与送检仪器的读数逐点比较。长廊里的导轨用独立基座支承，参观步道与基座之间留有隔振缝。','为什么要往返测两次？','同一刻线，从两侧接近时读数可能不同。检定员记录往程和返程的差值，以便维修人员判断传动机构是否存在间隙。'],
 ['温标实验室','从温室到西港冷库','公共温室的探头常年处于潮湿环境。西港冷库的探头则要经历反复降温和回暖。两类仪器送到同一间实验室，按各自的工作温区选择比对点。','零保障度是怎样传递的？','实验室以绝对温度记录比对结果。恒温槽稳定在 288 开时，民用仪表应指示零保障度。若记录的是升温幅度，两套温标的数值相同。'],
 ['统一授时室','一套时间如何抵达六城','授时室连续比较多台独立运行的钟。各城接收统一时号，记录信号往返耗时。铁路站钟以接收记录核对本地钟差，广播电台据此安排整时播报。','信号中断后怎么办？','站钟靠本地振荡器继续运行。链路恢复后，值班员先核对断联期间的偏差，再将校正前后的读数写入交接记录。']
]
const services=[
 ['轨道与长度量具','长度实验室','附量具编号、常用测段、安装方向和检修记录。成套使用的基座与测头请一并登记。','在常用测段往返比对，记录各测点偏差及回程差。','线路工区更换测头时，请保留原测头编号，以便核对维修前后的差值。'],
 ['冷库与温室探头','温标实验室','注明工作温区、显示温标、引线长度及配套读数器编号。','分别记录降温与回暖过程中的读数，核对示值偏差。','显示器若使用保障度，记录中应标明 °E。绝对温度与温差请分栏填写。'],
 ['站钟与计时器','统一授时室','记录最近一次校时的统一时间、断联时段与重新接收时号时的钟差。','比对连续运行中的快慢及断联后的累计偏差。','固定站钟可先提交比对记录。无法拆卸的钟组由维护单位安排现场比对。'],
 ['衡器与砝码','质量检定室','注明最大称量、最小分度与日常装载范围。成套砝码按原盒送检，注明缺件。','核对空秤零位，再按不同载荷逐级加载和卸载，记录同一载荷的示值差。','货台秤的偏载记录应注明砝码放置位置。'],
 ['量器与配给罐','容积检定室','注明标称容量、标线位置及器具用于盛入还是量出。可拆阀件应随器具登记。','在规定温度下按标线注液，核对实际盛入量或按约定沥液时间测定量出量。','大舱量储罐可提交舱体图和现场水位记录，安排分段标定。'],
 ['港池水位仪','长度实验室与沿岸测站','附测点编号、基准刻线位置、最近一次迁移日期及同期人工读数。','核对标尺零位、传感器位移与记录时标，分列水位和时间偏差。','水位仪迁移后须重新确认基准刻线。请勿将朔望推算的潮差趋势用作水位参考值。']
]
function renderList(campus){
 const data=campus?labs:services
 extra.insertAdjacentHTML('beforeend','<p>'+(campus?'计量局占据研究综合体水庭东侧的连续楼群。公共连廊将各实验区、温室和观测平台连在一起。':'选择仪器类型，查阅受理实验室、送检材料和比对项目。')+'</p><div class="halltabs">'+data.map(a=>'<button>'+a[0]+'</button>').join('')+'</div><div id="detail"></div>')
 const btns=extra.querySelectorAll('button')
 function choose(i){
 measureMotion.play($('#detail'),[{opacity:.35,transform:'translateY(10px)'},{opacity:1,transform:'none'}])
 btns.forEach((b,j)=>b.classList.toggle('active',i===j))
 const [,title,a,b,c]=data[i]
 $('#detail').innerHTML=(campus?'<img src="'+['entrance','length','thermal','time'][i]+'.png?v=campus" alt="'+['研究综合体水庭全景','光学比对长廊','温标实验室恒温槽','统一授时室钟组'][i]+'">':'')+'<div class="split"><div><small>'+(campus?'参观路线　/　0'+(i+1):'受理与准备')+'</small><h3>'+title+'</h3><p>'+a+'</p></div><div><small>'+(campus?'现场问答':'比对项目')+'</small><h3>'+(campus?b:'检定记录')+'</h3><p>'+(campus?'':b) +c+'</p></div></div><a href="'+(campus?'#service':'#standards')+'">'+(campus?'查看仪器送检指南':'查阅计量标准与换算')+'　→</a>'
 }
 btns.forEach((b,i)=>b.onclick=()=>choose(i));choose(0)
}
function calendar(){
 extra.insertAdjacentHTML('beforeend','<p>每月五周，每周八日。选择日期查看当日的主要月相、节令交接与潮差趋势。时刻均采用伊顿统一时间。</p><div class="picker"><button>上月</button><strong></strong><button>下月</button><button>今日</button></div><div class="calendar"></div><article id="report"></article>')
 let t=date(EUT.now()),y=t.y,m=Math.min(11,Math.floor(t.n/40))
 const [prev,next,today]=extra.querySelectorAll('button')
 const clock=d=>date(Math.floor(d*day/60)*60).clock.slice(0,5)
 function draw(n){
 const start=EUT.start(y)+m*40,box=$('.calendar')
 $('.picker strong').textContent=y+'年 '+(m+1)+'月'
 prev.disabled=y===1&&m===0
 box.innerHTML=Array.from('一二三四五六七八',s=>'<b>'+s+'</b>').join('')
 for(let i=0;i<40+Number(m===11&&y%5===0);i++){
 const d=start+i,events=[],k=Math.ceil((d-327)/8.1-1e-9),p=327+k*8.1
 if(p<d+1-1e-8)events.push([['朔','上弦','望','下弦'][(k%4+4)%4],p])
 const a=season(d+.5)
 if(a.begin>=d&&a.begin<d+1)events.push([turns[a.i],a.begin])
 if(a.end>=d&&a.end<d+1)events.push([turns[(a.i+1)%4],a.end])
 const b=document.createElement('button')
 if(i===40)b.className='leap'
 b.innerHTML=(i===40?'校历日':pad(i+1))+'<small>'+events.map(e=>e[0]).join(' ')+'</small>'
 b.onclick=()=>{
 box.querySelector('.active')?.classList.remove('active');b.classList.add('active')
 measureMotion.play($('#report'),[{opacity:.5,transform:'translateX(10px)'},{opacity:1,transform:'none'}])
 const f=phase(d+.5),pct=Math.round(50-50*Math.cos(f*2*Math.PI))
 $('#report').innerHTML='<small>伊顿纪元 '+date(d*day).label+'　/　EUT</small><h3>'+(events.map(([e,x])=>e+' '+clock(x+1e-9)).join('　')||'当日无主要月相或节令交接')+'</h3><p>12:00　波洛亮面 '+pct+'%　·　'+['大潮期','潮差渐小','小潮期','潮差渐大'][Math.round(f*8)%4]+'　·　北地'+names[a.i]+'季，南地'+names[(a.i+2)%4]+'季</p><p>北地东岸以半日潮为主。月相可供判断潮差变化，具体涨落时刻请查港区观测记录。</p>'
 }
 box.append(b);if(i===n)b.click()
 }
 }
 function move(delta){measureMotion.play($('.calendar'),[{opacity:.45,transform:'translateX('+delta*18+'px)'},{opacity:1,transform:'none'}]);m+=delta;if(m>11){y++;m=0}if(m<0){y--;m=11}draw(0)}
 prev.onclick=()=>move(-1);next.onclick=()=>move(1)
 today.onclick=()=>{t=date(EUT.now());y=t.y;m=Math.min(11,Math.floor(t.n/40));draw(t.n-m*40)}
 today.click()
}
$('#duration').insertAdjacentHTML('afterbegin','<h2>时长换算</h2><p>输入连续经过的标准分，换算为伊顿日、时、分。每时 64 分。</p><div class="timebox"><label>标准分 <input id="elapsed" type="number" min="0" max="999999999" value="1536"></label><output for="elapsed"></output></div>')
const elapsed=$('#elapsed')
elapsed.oninput=()=>{const v=elapsed.valueAsNumber;$('.timebox output').textContent=elapsed.validity.valid&&Number.isInteger(v)?Math.floor(v/1536)+' 日 '+Math.floor(v%1536/64)+' 时 '+v%64+' 分':'请输入有效的非负整数'}
elapsed.oninput()
function view(){
 const key=location.hash.slice(1).split('/')[0],sub=Object.hasOwn(sections,key)
 home.hidden=sub||key==='standards';extra.hidden=!sub;stand.hidden=key!=='standards'
 if(!stand.hidden){renderUnits(location.hash.split('/')[1]);window.scrollTo(0,0)}
 if(sub){
 extra.innerHTML='<a href="#clock">←　统一授时</a><h1>'+sections[key]+'</h1>'
 if(key==='supply')supply(extra);else if(key==='calendar')calendar();else renderList(key==='campus')
 window.scrollTo(0,0)
 }else if(key==='clock')document.getElementById(key).scrollIntoView()
 document.title='伊顿计量局 · '+(sub?sections[key]:key==='standards'?'计量标准':'统一授时')
}
const navigate=()=>measureMotion.route(view)
addEventListener('hashchange',navigate);navigate()
})()

