Eden.header('measure',[['clock','统一授时'],['standards','计量标准'],['campus','院区'],['calendar','历表'],['service','送检'],['supply','采购']])
const $=s=>document.querySelector(s),write=(id,t)=>$('#'+id).textContent=t
const tab=()=>Eden.tab(location.hash.slice(1).split("/")[0]||'clock')
tab();addEventListener('hashchange',tab)
const {date,day,phase,season,cycle,pad}=EUT
function moon(p){
 const c=$('canvas').getContext('2d'),im=c.createImageData(400,400),a=p*2*Math.PI
 let seed=47
 for(let j=0;j<400;j++)for(let i=0;i<400;i++){
   const x=(i-199.5)/198,y=(j-199.5)/198,z=Math.sqrt(1-x*x-y*y)
   if(!z)continue
   const light=Math.max(0,x*Math.sin(a)-z*Math.cos(a))
   const noise=()=> (seed=seed*16807%2147483647)/2147483647
   let u=0
   for(let f=4;f<220;f*=2.1)u+=Math.sin(f*x+2*Math.sin(f*y))*Math.cos(f*z+f*y)/Math.pow(f,.29)
   const v=(.78+.17*u+.18*noise())*(.12+.92*Math.pow(light,.44))
   im.data.set([245*v,228*v+4,207*v+9,255],(j*400+i)*4)
 }
 c.putImageData(im,0,0)
}
const range=$('input[type=range]'),names='春夏秋冬',turns=['春分','夏至','秋分','冬至']
let last,scene=-1,gate=true
$('#caption').onclick=()=>{gate=!gate;scene=-1;update()}
function update(){
 const s=EUT.now(),t=date(s),d=s/day,real=season(d).i
 $('#digits').innerHTML=t.clock.replaceAll(':','<b>:</b>')
 write('today','伊顿纪元 '+t.label+'　'+(t.n===480?'':'周'+'一二三四五六七八'[t.n%8]))
 $('#seconds').style.setProperty('--p',(s%60+1)*100/60+'%')
 if(scene!==real){
   scene=real
   $('.scene').style.backgroundImage=gate?'': 'url("../伊顿城市天际线/登陆城四季/0'+(real+1)+'-'+names[real]+'.png")'
   write('caption','⇄')
   $('#caption').title=gate?'切换至登陆城四季景观':'切换至研究综合体'
   $('#caption').setAttribute('aria-label',$('#caption').title)
 }
 const v=d+Number(range.value),key=Math.floor(v*1536)
 if(last===key)return
 last=key
 const p=phase(v),q=Math.floor(p*4),seasonData=season(v),{i,begin,end}=seasonData
 write('date',date(Math.round(v*day)).label)
 write('phase',['新月','蛾眉月','上弦月','盈凸月','满月','亏凸月','下弦月','残月'][Math.round(p*8)%8])
 write('lit','亮面 '+Math.round(50-50*Math.cos(2*Math.PI*p))+'%')
 write('event','距'+['上弦','满月','下弦','新月'][q]+' '+((.25*(q+1)-p)*cycle).toFixed(1)+' 日')
 moon(p)
 const y=x=>26-19*Math.cos(4*Math.PI*x)
 write('tide',['大潮期','潮差渐小','小潮期','潮差渐大'][Math.round(p*8)%4])
 $('#wave').innerHTML='<path stroke="#86afb9" fill="none" stroke-width="2" d="M'+Array.from({length:161},(_,k)=>(5+k*1.93)+','+y(k/160)).join(' L')+'"/><circle fill="#ff7526" cx="'+(5+p*308.8)+'" cy="'+y(p)+'" r="5"/>'
 write('season','北地'+names[i]+'季')
 $('#track i').style.width=100*(v-begin)/(end-begin)+'%'
 const e=date(Math.round(end*day))
 write('turn',turns[(i+1)%4]+'　'+e.label+' '+e.clock.slice(0,5))
 write('south','南地'+names[(i+2)%4]+'季　·　距换季 '+(end-v).toFixed(1)+' 日')
}
range.oninput=update
for(const [id,step] of [['prev',-1],['next',1],['reset',0]])$('#'+id).onclick=()=>{range.value=step?Number(range.value)+step:0;update()}
update();setInterval(update,1000)
